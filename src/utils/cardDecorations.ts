import christmasLights3d from '../assets/images/christmas-lights-3d.png';
import christmasHolly3d from '../assets/images/christmas-holly-bell-3d.png';
import christmasWreathGifts3d from '../assets/images/christmas-wreath-gifts-3d.png';
import christmasCorners3d from '../assets/images/christmas-corners-3d.png';
import { CardThemeId } from '../types/card';

// Share the same transparent 3D artwork between previews and PNG downloads.
export function getCardDecorationUrl(_themeId: CardThemeId): string {
  return christmasCorners3d;
}

export const extraCardDecoration = { src: christmasWreathGifts3d, x: 60, y: 1328, width: 240, height: 160 };

export const cardHolly3d = christmasHolly3d;

export const cardLights3d = { src: christmasLights3d, x: 220, y: 0, width: 760, height: 140 };
