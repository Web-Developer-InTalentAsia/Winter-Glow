import christmasCorners3d from '../assets/images/christmas-corners-3d.png';
import { CardThemeId } from '../types/card';

// Share the same transparent 3D artwork between previews and PNG downloads.
export function getCardDecorationUrl(_themeId: CardThemeId): string {
  return christmasCorners3d;
}
