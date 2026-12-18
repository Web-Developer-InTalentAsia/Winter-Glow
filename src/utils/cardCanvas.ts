import { getCardDecorationUrl } from './cardDecorations';
import { CARD_THEMES, CardState, PhotoTone } from '../types/card';

const loadedImages = new Map<string, Promise<HTMLImageElement>>();
function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = loadedImages.get(src);
  if (cached) return cached;
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
  if (loadedImages.size >= 8) loadedImages.delete(loadedImages.keys().next().value!);
  loadedImages.set(src, promise);
  promise.catch(() => loadedImages.delete(src));
  return promise;
}

function getToneFilter(tone: PhotoTone): string {
  switch (tone) {
    case 'warm':
      return 'sepia(0.16) saturate(1.1) contrast(1.03) brightness(1.02)';
    case 'noir':
      return 'grayscale(1) contrast(1.12) brightness(1.02)';
    case 'natural':
    default:
      return 'none';
  }
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawCoverPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  state: CardState
) {
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const boxAspect = w / h;

  let baseW = w;
  let baseH = h;
  if (imgAspect > boxAspect) {
    baseH = h;
    baseW = h * imgAspect;
  } else {
    baseW = w;
    baseH = w / imgAspect;
  }

  const scaledW = baseW * state.photoZoom;
  const scaledH = baseH * state.photoZoom;
  const maxShiftX = Math.max(0, (scaledW - w) / 2);
  const maxShiftY = Math.max(0, (scaledH - h) / 2);
  const shiftX = (state.photoOffsetX / 50) * maxShiftX;
  const shiftY = (state.photoOffsetY / 50) * maxShiftY;

  const drawX = x + (w - scaledW) / 2 + shiftX;
  const drawY = y + (h - scaledH) / 2 + shiftY;

  ctx.filter = getToneFilter(state.photoTone);
  ctx.drawImage(img, drawX, drawY, scaledW, scaledH);
  ctx.filter = 'none';
}

function drawArchPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const radius = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + radius);
  ctx.arc(x + radius, y + radius, radius, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

// Both the live preview and the downloaded PNG use this one composition.
export async function renderGreetingCardCanvas(
  state: CardState,
  width = 1200,
  height = 1600
): Promise<HTMLCanvasElement> {
  const theme = CARD_THEMES[state.themeId];
  await Promise.all([
    document.fonts.load('500 72px "Bodoni Moda"'),
    document.fonts.load('italic 600 34px "Bodoni Moda"'),
    document.fonts.load('400 28px "Plus Jakarta Sans"'),
    document.fonts.load('600 18px "Plus Jakarta Sans"'),
  ]);
  const [portrait, corners] = await Promise.all([
    state.photoDataUrl ? loadImage(state.photoDataUrl) : Promise.resolve(null),
    loadImage(getCardDecorationUrl(state.themeId)),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.scale(width / 1200, height / 1600);
  ctx.fillStyle = theme.paperBg;
  ctx.fillRect(0, 0, 1200, 1600);
  const ink = theme.headlineColor;
  const trim = theme.isDark ? '#C3B58F' : '#8F7650';

  // A consistent safe area separates the portrait from the corner ornaments.
  ctx.strokeStyle = trim;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = .5;
  ctx.strokeRect(58, 58, 1084, 1484);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.accentColor;
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('C H R I S T M A S   W I S H E S', 600, 162);

  const arch = state.themeId === 'arch';
  const photo = { x: arch ? 250 : 220, y: 235, w: arch ? 700 : 760, h: 710 };
  const outline = () => {
    if (arch) drawArchPath(ctx, photo.x, photo.y, photo.w, photo.h);
    else { ctx.beginPath(); ctx.rect(photo.x, photo.y, photo.w, photo.h); }
  };
  if (!arch) {
    ctx.fillStyle = theme.isDark ? '#EDE8DC' : '#FFFFFF';
    ctx.fillRect(photo.x - 12, photo.y - 12, photo.w + 24, photo.h + 24);
  }
  ctx.save();
  outline();
  ctx.clip();
  ctx.fillStyle = theme.isDark ? '#314437' : '#E5E5DA';
  ctx.fillRect(photo.x, photo.y, photo.w, photo.h);
  if (portrait) drawCoverPhoto(ctx, portrait, photo.x, photo.y, photo.w, photo.h, state);
  else {
    ctx.fillStyle = ink;
    ctx.font = '500 36px "Bodoni Moda", Georgia, serif';
    ctx.fillText('Your photo here', 600, 580);
    ctx.globalAlpha = .7;
    ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Choose a favourite Christmas moment', 600, 624);
  }
  ctx.restore();
  outline();
  ctx.strokeStyle = trim;
  ctx.lineWidth = 2;
  ctx.stroke();

  const headline = state.headline.trim() || 'Merry Christmas';
  let headlineSize = 72;
  do {
    ctx.font = '500 ' + headlineSize + 'px "Bodoni Moda", Georgia, serif';
    if (ctx.measureText(headline).width <= 880) break;
    headlineSize -= 2;
  } while (headlineSize > 28);
  ctx.fillStyle = ink;
  ctx.fillText(headline, 600, 1052, 880);
  ctx.strokeStyle = trim;
  ctx.lineWidth = 2;
  ctx.beginPath();ctx.moveTo(565, 1091);ctx.lineTo(635, 1091);ctx.stroke();

  let bodySize = 28;
  let lines: string[];
  do {
    ctx.font = '400 ' + bodySize + 'px "Plus Jakarta Sans", sans-serif';
    lines = wrapCanvasText(ctx, state.message, 760);
    if (lines.length <= 3) break;
    bodySize -= 1;
  } while (bodySize > 18);
  ctx.fillStyle = theme.bodyColor;
  lines.forEach((line, index) => ctx.fillText(line, 600, 1150 + index * 41, 760));
  const signatureY = Math.max(1265, 1150 + Math.max(0, lines.length - 1) * 41 + 80);
  if (state.sender.trim()) {
    ctx.fillStyle = theme.accentColor;
    ctx.font = 'italic 600 34px "Bodoni Moda", Georgia, serif';
    ctx.fillText(state.sender.trim(), 600, signatureY, 760);
  }

  // A discreet, centred brand lockup, with no extra clip-art beside the signature.
  ctx.strokeStyle = trim;
  ctx.globalAlpha = .5;
  ctx.beginPath();ctx.moveTo(460, 1350);ctx.lineTo(740, 1350);ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = ink;
  ctx.font = '500 36px "Bodoni Moda", Georgia, serif';
  ctx.fillText('Winter Glow', 600, 1415);

  // Scale each corner separately: artwork never intrudes into the photo or words.
  const sw = corners.naturalWidth / 2;
  const sh = corners.naturalHeight / 2;
  const dw = 600 * .58;
  const dh = 800 * .58;
  ctx.drawImage(corners, 0, 0, sw, sh, 0, 0, dw, dh);
  ctx.drawImage(corners, sw, 0, sw, sh, 1200 - dw, 0, dw, dh);
  ctx.drawImage(corners, 0, sh, sw, sh, 0, 1600 - dh, dw, dh);
  ctx.drawImage(corners, sw, sh, sw, sh, 1200 - dw, 1600 - dh, dw, dh);
  return canvas;
}
