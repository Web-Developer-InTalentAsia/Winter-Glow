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

  const useContain = state.photoFit !== 'cover';
  const scale = useContain ? Math.min(w / img.naturalWidth, h / img.naturalHeight) : Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const baseW = img.naturalWidth * scale;
  const baseH = img.naturalHeight * scale;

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

// One print-inspired composition is shared by the live preview and PNG export.
export async function renderGreetingCardCanvas(state: CardState, width = 1200, height = 1600): Promise<HTMLCanvasElement> {
  const theme = CARD_THEMES[state.themeId];
  await Promise.all([
    document.fonts.load('400 160px "Great Vibes"'),
    document.fonts.load('500 40px "Bodoni Moda"'),
    document.fonts.load('400 28px "Plus Jakarta Sans"'),
    document.fonts.load('600 18px "Plus Jakarta Sans"'),
  ]);
  const [portrait, corners] = await Promise.all([
    state.photoDataUrl ? loadImage(state.photoDataUrl) : Promise.resolve(null),
    loadImage(getCardDecorationUrl(state.themeId)),
  ]);
  const canvas = document.createElement('canvas');canvas.width = width;canvas.height = height;
  const ctx = canvas.getContext('2d');if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.scale(width / 1200, height / 1600);
  const red = '#A62438', green = '#244C36', cream = '#FFF8E7';
  const outer = state.themeId === 'editorial' ? '#9E2537' : theme.paperBg;
  const headingInk = state.themeId === 'crimson' ? red : green;

  // Woven festive border and a warm paper centre, instead of a portrait arch.
  ctx.fillStyle = outer;ctx.fillRect(0, 0, 1200, 1600);
  ctx.save();ctx.globalAlpha = .4;
  for (let n = 0; n < 1600; n += 88) {
    ctx.fillStyle = '#D03642';ctx.fillRect(n, 0, 18, 1600);ctx.fillRect(0, n, 1200, 18);
    ctx.fillStyle = '#DBBC6B';ctx.fillRect(n + 39, 0, 2, 1600);ctx.fillRect(0, n + 39, 1200, 2);
  }
  ctx.restore();
  ctx.fillStyle = cream;ctx.beginPath();ctx.roundRect(62, 62, 1076, 1476, 22);ctx.fill();
  ctx.strokeStyle = '#D8C8A6';ctx.lineWidth = 1.5;ctx.setLineDash([4, 8]);
  ctx.beginPath();ctx.roundRect(83, 83, 1034, 1434, 14);ctx.stroke();ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.fillStyle = red;ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('W I N T E R   G L O W', 600, 144);
  const defaultHeadline = !state.headline.trim() || state.headline.trim().toLowerCase() === 'merry christmas';
  ctx.fillStyle = headingInk;
  ctx.font = '400 102px "Great Vibes", cursive';
  if (defaultHeadline) {
    ctx.fillText('Merry', 600, 258);
    ctx.fillStyle = red;ctx.font = '400 162px "Great Vibes", cursive';
    ctx.fillText('Christmas', 600, 380);
  } else {
    ctx.font = '400 104px "Great Vibes", cursive';
    ctx.fillText(state.headline.trim(), 600, 310, 830);
  }

  // A cream photo print, a contrasting backing card, and tiny paper-tape corners.
  ctx.save();ctx.translate(600, 773);ctx.rotate(3 * Math.PI / 180);
  ctx.fillStyle = headingInk;ctx.fillRect(-383, -350, 766, 708);ctx.restore();
  ctx.save();ctx.translate(600, 773);ctx.rotate(-3 * Math.PI / 180);
  ctx.shadowColor = '#2A211D30';ctx.shadowBlur = 22;ctx.shadowOffsetY = 11;
  ctx.fillStyle = '#FFFFFF';ctx.fillRect(-381, -355, 762, 690);
  ctx.shadowColor = 'transparent';ctx.shadowBlur = 0;ctx.shadowOffsetY = 0;
  const photo = {x: -359, y: -333, w: 718, h: 585};
  ctx.save();ctx.beginPath();ctx.rect(photo.x,photo.y,photo.w,photo.h);ctx.clip();
  ctx.fillStyle = '#EAE7DD';ctx.fillRect(photo.x,photo.y,photo.w,photo.h);
  if (portrait) drawCoverPhoto(ctx,portrait,photo.x,photo.y,photo.w,photo.h,state);
  else {
    ctx.fillStyle=green;ctx.font='500 38px "Bodoni Moda", Georgia, serif';ctx.fillText('Your favourite moment',0,-35);
    ctx.font='400 23px "Plus Jakarta Sans", sans-serif';ctx.fillText('Tap to add your photo',0,12);
  }
  ctx.restore();ctx.fillStyle='#8D846E';ctx.font='400 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('A MOMENT TO KEEP',0,300);ctx.restore();
  ctx.save();ctx.globalAlpha=.85;ctx.fillStyle='#DCD5B2';
  ctx.translate(276,429);ctx.rotate(-26*Math.PI/180);ctx.fillRect(-75,-20,150,40);ctx.restore();
  ctx.save();ctx.globalAlpha=.85;ctx.fillStyle='#DCD5B2';
  ctx.translate(956,1083);ctx.rotate(-26*Math.PI/180);ctx.fillRect(-75,-20,150,40);ctx.restore();

  let size=28,lines:string[];
  do {ctx.font='400 '+size+'px "Plus Jakarta Sans", sans-serif';lines=wrapCanvasText(ctx,state.message,790);if(lines.length<=3)break;size--;}while(size>18);
  const messageStart=1215;
  ctx.fillStyle='#4C5B48';lines.forEach((line,i)=>ctx.fillText(line,600,messageStart+i*40,790));
  ctx.fillStyle=red;ctx.font='400 48px "Great Vibes", cursive';
  if(state.sender.trim())ctx.fillText(state.sender.trim(),600,Math.max(1345, messageStart + Math.max(0, lines.length - 1) * 40 + 80),720);
  ctx.fillStyle=green;ctx.font='500 30px "Bodoni Moda", Georgia, serif';ctx.fillText('Winter Glow',600,1460);

  // Dimensional ornaments remain on the border, away from the photograph.
  const sw=corners.naturalWidth/2,sh=corners.naturalHeight/2,dw=360,dh=480;
  ctx.drawImage(corners,0,0,sw,sh,0,0,dw,dh);
  ctx.drawImage(corners,sw,0,sw,sh,1200-dw,0,dw,dh);
  ctx.drawImage(corners,0,sh,sw,sh,0,1600-dh,dw,dh);
  ctx.drawImage(corners,sw,sh,sw,sh,1200-dw,1600-dh,dw,dh);
  return canvas;
}
