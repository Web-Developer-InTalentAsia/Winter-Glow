import { CardThemeId } from '../types/card';

// Shared vector artwork keeps the preview and PNG decoration in sync.
export function getCardDecorationUrl(themeId: CardThemeId): string {
  const dark = themeId !== 'editorial';
  const gold = dark ? '#E2C47E' : '#B98B3C';
  const pine = dark ? '#638D58' : '#345C38';
  const branch = `<path d="M0 0Q74 28 150 130" fill="none" stroke="${pine}" stroke-width="3"/>${Array.from({length:10},(_,i)=>{
    const x=12+i*12,y=5+i*10;
    return `<path d="M${x} ${y}l-5 -27M${x} ${y}l26 -3M${x} ${y}l-17 -18M${x} ${y}l28 10" stroke="${pine}" stroke-width="3" stroke-linecap="round"/>`;
  }).join('')}<g fill="#C74343" stroke="#E5A48B" stroke-width="1"><circle cx="33" cy="58" r="9"/><circle cx="48" cy="65" r="8"/><circle cx="36" cy="77" r="7"/></g>`;
  const corners=`<g transform="translate(32 30)">${branch}</g><g transform="translate(1168 30) scale(-1 1)">${branch}</g><g transform="translate(32 1570) scale(1 -1)">${branch}</g><g transform="translate(1168 1570) scale(-1 -1)">${branch}</g>`;
  const baubles=[170,1030].map((x,i)=>`<path d="M${x} 0V${i?90:60}" stroke="${gold}" stroke-width="2"/><circle cx="${x}" cy="${i?109:79}" r="18" fill="${i?'#A62E3C':gold}"/><path d="M${x-8} ${i?99:69}q-5 6-3 11" fill="none" stroke="#FFF5DA" stroke-width="3" opacity=".7"/>`).join('');
  const plaid=themeId==='crimson'?`<defs><pattern id="tartan" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#AF3037"/><path d="M12 0v48M0 12h48" stroke="#183A2B" stroke-width="12" opacity=".8"/><path d="M32 0v48M0 32h48" stroke="${gold}" stroke-width="1.5"/></pattern></defs><path d="M0 0h24v1600H0ZM1176 0h24v1600h-24ZM0 0h1200v24H0ZM0 1576h1200v24H0Z" fill="url(#tartan)"/>`:'';
  const bow=`<g transform="translate(600 1535)" fill="#A42D39" stroke="${gold}" stroke-width="1.5"><path d="M0 0C-90-60-95 17-9 5L-24 39L0 22L24 39L9 5C95 17 90-60 0 0Z"/><ellipse rx="9" ry="12"/></g>`;
  const frame=`<rect x="42" y="42" width="1116" height="1516" rx="2" fill="none" stroke="${gold}" stroke-width="2" opacity=".65"/>`;
  const artwork=themeId==='editorial'?corners+bow:frame+corners+baubles+bow+plaid;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600" viewBox="0 0 1200 1600">${artwork}</svg>`);
}
