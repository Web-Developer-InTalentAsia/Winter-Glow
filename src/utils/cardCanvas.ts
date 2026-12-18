import { cardLights3d, cardHolly3d, extraCardDecoration, getCardDecorationUrl } from './cardDecorations';
import { CARD_THEMES, CardState, PhotoTone } from '../types/card';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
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

export async function renderGreetingCardCanvas(
  state: CardState,
  width = 1200,
  height = 1600
): Promise<HTMLCanvasElement> {
  const theme = CARD_THEMES[state.themeId];
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  if (document.fonts && document.fonts.ready) {
    await Promise.all([
      document.fonts.load('500 84px "Bodoni Moda"'),
      document.fonts.load('italic 600 34px "Bodoni Moda"'),
      document.fonts.load('400 26px "Plus Jakarta Sans"'),
      document.fonts.load('600 20px "Plus Jakarta Sans"'),
    ]);
    await document.fonts.ready;
  }

  // Paper base
  ctx.fillStyle = theme.paperBg;
  ctx.fillRect(0, 0, width, height);

  const userImg = state.photoDataUrl
    ? await loadImage(state.photoDataUrl).catch(() => null)
    : null;
  const centerX = width / 2;

  if (state.themeId === 'arch') {
    // Double pine hairline border
    ctx.strokeStyle = theme.borderColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(54, 54, width - 108, height - 108);
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(68, 68, width - 136, height - 136);
    ctx.globalAlpha = 1;

    // Top edition mark
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accentColor;
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('C H R I S T M A S   W I S H E S', centerX, 134);

    // Arch Photo Window
    const archW = 660;
    const archH = 770;
    const archX = centerX - archW / 2;
    const archY = 180;

    ctx.save();
    drawArchPath(ctx, archX, archY, archW, archH);
    ctx.clip();
    if (userImg) {
      drawCoverPhoto(ctx, userImg, archX, archY, archW, archH, state);
    } else {
      ctx.fillStyle = '#2C4C3C';
      ctx.fillRect(archX, archY, archW, archH);
    }
    ctx.restore();

    // Fine gold inner arch outline
    ctx.save();
    drawArchPath(ctx, archX, archY, archW, archH);
    ctx.strokeStyle = '#9CAF98';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Typography below arch
    let y = 1075;
    ctx.fillStyle = theme.headlineColor;
    ctx.font = '500 84px "Bodoni Moda", Georgia, serif';
    ctx.fillText(state.headline.trim() || 'Merry Christmas', centerX, y);

    y += 42;
    ctx.strokeStyle = '#9CAF98';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - 60, y);
    ctx.lineTo(centerX + 60, y);
    ctx.stroke();

    y += 56;
    ctx.fillStyle = theme.bodyColor;
    ctx.font = '400 26px "Plus Jakarta Sans", sans-serif';
    const lines = wrapCanvasText(ctx, state.message, 840).slice(0, 3);
    lines.forEach((line) => {
      ctx.fillText(line, centerX, y);
      y += 38;
    });

    if (state.sender.trim()) {
      ctx.fillStyle = theme.accentColor;
      ctx.font = 'italic 600 34px "Bodoni Moda", Georgia, serif';
      ctx.fillText(state.sender.trim(), centerX, height - 120);
    }
  } else if (state.themeId === 'crimson') {
    // Subtle gold inset border
    ctx.strokeStyle = theme.borderColor;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2;
    ctx.strokeRect(58, 58, width - 116, height - 116);
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accentColor;
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('C H R I S T M A S   W I S H E S', centerX, 134);

    // Classic White Photo Mat
    const photoW = 760;
    const photoH = 720;
    const photoX = centerX - photoW / 2;
    const photoY = 185;
    const matPad = 24;

    ctx.save();
    ctx.shadowColor = 'rgba(20, 6, 8, 0.35)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(
      photoX - matPad,
      photoY - matPad,
      photoW + matPad * 2,
      photoH + matPad * 2 + 28
    );
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(photoX, photoY, photoW, photoH);
    ctx.clip();
    if (userImg) {
      drawCoverPhoto(ctx, userImg, photoX, photoY, photoW, photoH, state);
    } else {
      ctx.fillStyle = '#EAE5DA';
      ctx.fillRect(photoX, photoY, photoW, photoH);
    }
    ctx.restore();

    let y = 1075;
    ctx.fillStyle = theme.headlineColor;
    ctx.font = '500 84px "Bodoni Moda", Georgia, serif';
    ctx.fillText(state.headline.trim() || 'Merry Christmas', centerX, y);

    const holly = await loadImage(cardHolly3d);
    ctx.drawImage(holly, centerX - 33, y + 12, 66, 44);

    y += 92;
    ctx.fillStyle = theme.bodyColor;
    ctx.font = '400 26px "Plus Jakarta Sans", sans-serif';
    const lines = wrapCanvasText(ctx, state.message, 840).slice(0, 3);
    lines.forEach((line) => {
      ctx.fillText(line, centerX, y);
      y += 38;
    });

    if (state.sender.trim()) {
      ctx.fillStyle = theme.accentColor;
      ctx.font = 'italic 600 34px "Bodoni Moda", Georgia, serif';
      ctx.fillText(state.sender.trim(), centerX, height - 115);
    }
  } else if (state.themeId === 'editorial') {
    // Modern Print: Large clean top photo + generous editorial white space below
    const margin = 72;
    const photoX = margin;
    const photoY = margin;
    const photoW = width - margin * 2;
    const photoH = 880;

    ctx.save();
    ctx.beginPath();
    ctx.rect(photoX, photoY, photoW, photoH);
    ctx.clip();
    if (userImg) {
      drawCoverPhoto(ctx, userImg, photoX, photoY, photoW, photoH, state);
    } else {
      ctx.fillStyle = '#E4E7DD';
      ctx.fillRect(photoX, photoY, photoW, photoH);
    }
    ctx.restore();

    // Subtle hairline under photo
    ctx.textAlign = 'center';
    let y = 1085;
    ctx.fillStyle = theme.headlineColor;
    ctx.font = '500 86px "Bodoni Moda", Georgia, serif';
    ctx.fillText(state.headline.trim() || 'Merry Christmas', centerX, y);

    y += 58;
    ctx.fillStyle = theme.bodyColor;
    ctx.font = '400 26px "Plus Jakarta Sans", sans-serif';
    const lines = wrapCanvasText(ctx, state.message, 860).slice(0, 3);
    lines.forEach((line) => {
      ctx.fillText(line, centerX, y);
      y += 38;
    });

    // Bottom signature + subtle Winter Glow mark
    const footerParts = [state.sender.trim()].filter(Boolean);
    ctx.fillStyle = theme.accentColor;
    ctx.font = 'italic 600 32px "Bodoni Moda", Georgia, serif';
    ctx.fillText(footerParts.join('  ·  '), centerX, height - 105);
  } else {
    // Midnight Pine: Deep evergreen charcoal + brass corner brackets
    const inset = 64;
    const arm = 64;
    ctx.strokeStyle = theme.borderColor;
    ctx.lineWidth = 3;
    // Top-left
    ctx.beginPath();
    ctx.moveTo(inset, inset + arm);
    ctx.lineTo(inset, inset);
    ctx.lineTo(inset + arm, inset);
    // Top-right
    ctx.moveTo(width - inset - arm, inset);
    ctx.lineTo(width - inset, inset);
    ctx.lineTo(width - inset, inset + arm);
    // Bottom-left
    ctx.moveTo(inset, height - inset - arm);
    ctx.lineTo(inset, height - inset);
    ctx.lineTo(inset + arm, height - inset);
    // Bottom-right
    ctx.moveTo(width - inset - arm, height - inset);
    ctx.lineTo(width - inset, height - inset);
    ctx.lineTo(width - inset, height - inset - arm);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accentColor;
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('C H R I S T M A S   W I S H E S', centerX, 134);

    const photoW = 720;
    const photoH = 740;
    const photoX = centerX - photoW / 2;
    const photoY = 185;

    ctx.save();
    ctx.beginPath();
    ctx.rect(photoX, photoY, photoW, photoH);
    ctx.clip();
    if (userImg) {
      drawCoverPhoto(ctx, userImg, photoX, photoY, photoW, photoH, state);
    } else {
      ctx.fillStyle = '#303731';
      ctx.fillRect(photoX, photoY, photoW, photoH);
    }
    ctx.restore();

    ctx.strokeStyle = theme.borderColor;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(photoX - 12, photoY - 12, photoW + 24, photoH + 24);

    let y = 1075;
    ctx.fillStyle = theme.headlineColor;
    ctx.font = '500 84px "Bodoni Moda", Georgia, serif';
    ctx.fillText(state.headline.trim() || 'Merry Christmas', centerX, y);

    y += 42;
    ctx.strokeStyle = theme.borderColor;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(centerX - 55, y);
    ctx.lineTo(centerX + 55, y);
    ctx.stroke();
    ctx.globalAlpha = 1;

    y += 56;
    ctx.fillStyle = theme.bodyColor;
    ctx.font = '400 26px "Plus Jakarta Sans", sans-serif';
    const lines = wrapCanvasText(ctx, state.message, 840).slice(0, 3);
    lines.forEach((line) => {
      ctx.fillText(line, centerX, y);
      y += 38;
    });

    if (state.sender.trim()) {
      ctx.fillStyle = theme.accentColor;
      ctx.font = 'italic 600 34px "Bodoni Moda", Georgia, serif';
      ctx.fillText(state.sender.trim(), centerX, height - 115);
    }
  }

  const decorations = await loadImage(getCardDecorationUrl(state.themeId));
  ctx.drawImage(decorations, 0, 0, width, height);

  const gifts = await loadImage(extraCardDecoration.src);
  const d = extraCardDecoration;
  ctx.drawImage(gifts, d.x / 1200 * width, d.y / 1600 * height, d.width / 1200 * width, d.height / 1600 * height);

  const lights = await loadImage(cardLights3d.src);
  const l = cardLights3d;
  ctx.drawImage(lights, l.x / 1200 * width, l.y / 1600 * height, l.width / 1200 * width, l.height / 1600 * height);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.headlineColor;
  ctx.font = '500 29px "Bodoni Moda", Georgia, serif';
  ctx.fillText('Winter Glow', width / 2, height * 0.968, width * 0.4);
  ctx.restore();

  return canvas;
}
