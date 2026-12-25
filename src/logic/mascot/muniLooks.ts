import type { ImageSourcePropType } from 'react-native';

import type { SceneAtmosphere } from '../weather/localWeather';
import { MASCOT_IMAGES } from './mascotConfig';
import { MUNI_BACKGROUNDS, type BackgroundCategory } from './muniBackgrounds';

export type { BackgroundCategory };

export const BACKGROUND_CATEGORIES: readonly ('All' | BackgroundCategory)[] = [
  'All',
  'Landmarks',
  'Philippines',
  'Asia',
  'Everyday',
];

export type MuniOption = {
  id: string;
  label: string;
  image: ImageSourcePropType;
  category?: BackgroundCategory;
};

export const outfits: MuniOption[] = [
  { id: 'welcome', label: 'Welcome', image: MASCOT_IMAGES.welcome },
  { id: 'lavender-hoodie', label: 'Lavender Hoodie', image: require('../../../assets/Outfits/lavender-hoodie.png') },
  { id: 'varsity', label: 'Varsity', image: require('../../../assets/Outfits/varsity.png') },
  { id: 'sundress', label: 'Sundress', image: require('../../../assets/Outfits/sundress.png') },
  { id: 'pinafore', label: 'Pinafore', image: require('../../../assets/Outfits/pinafore.png') },
  { id: 'raincoat', label: 'Raincoat', image: require('../../../assets/Outfits/raincoat.png') },
  { id: 'resort', label: 'Resort', image: require('../../../assets/Outfits/resort.png') },
];

export const DEFAULT_DASHBOARD_MUNI_LOOK = 'purple-tee';

export const dashboardOutfits: MuniOption[] = [
  { id: 'purple-tee', label: 'Purple Tee', image: require('../../../assets/Mascot/dashboard-muni-outfits/purple-tee.png') },
  { id: 'lavender-hoodie', label: 'Lavender Hoodie', image: require('../../../assets/Mascot/dashboard-muni-outfits/lavender-hoodie.png') },
  { id: 'sage-cardigan', label: 'Sage Cardigan', image: require('../../../assets/Mascot/dashboard-muni-outfits/sage-cardigan.png') },
  { id: 'varsity', label: 'Varsity', image: require('../../../assets/Mascot/dashboard-muni-outfits/varsity.png') },
  { id: 'sundress', label: 'Sundress', image: require('../../../assets/Mascot/dashboard-muni-outfits/sundress.png') },
  { id: 'pinafore', label: 'Pinafore', image: require('../../../assets/Mascot/dashboard-muni-outfits/pinafore.png') },
  { id: 'raincoat', label: 'Raincoat', image: require('../../../assets/Mascot/dashboard-muni-outfits/raincoat.png') },
  { id: 'resort', label: 'Resort', image: require('../../../assets/Mascot/dashboard-muni-outfits/resort.png') },
  { id: 'cable-knit-sweater', label: 'Cable Knit', image: require('../../../assets/Mascot/dashboard-muni-outfits/cable-knit-sweater.png') },
  { id: 'denim-jacket', label: 'Denim Jacket', image: require('../../../assets/Mascot/dashboard-muni-outfits/denim-jacket.png') },
  { id: 'layered-purple-dress', label: 'Purple Dress', image: require('../../../assets/Mascot/dashboard-muni-outfits/layered-purple-dress.png') },
  { id: 'plum-blazer', label: 'Plum Blazer', image: require('../../../assets/Mascot/dashboard-muni-outfits/plum-blazer.png') },
  { id: 'teal-fleece', label: 'Teal Fleece', image: require('../../../assets/Mascot/dashboard-muni-outfits/teal-fleece.png') },
];

export const poses: MuniOption[] = [
  { id: 'photographer', label: 'Photographer', image: require('../../../assets/Mascot/pose-pack/photographer.png') },
  { id: 'rainy-walk', label: 'Rainy Walk', image: require('../../../assets/Mascot/pose-pack/rainy-walk.png') },
  { id: 'reminder', label: 'Reminder', image: require('../../../assets/Mascot/pose-pack/reminder.png') },
  { id: 'thank-you', label: 'Thank You', image: require('../../../assets/Mascot/pose-pack/thank-you.png') },
  { id: 'thinking', label: 'Thinking', image: require('../../../assets/Mascot/pose-pack/thinking.png') },
  { id: 'victory', label: 'Victory', image: require('../../../assets/Mascot/pose-pack/victory.png') },
];

export function getMuniBackgrounds(atmosphere: SceneAtmosphere): MuniOption[] {
  return MUNI_BACKGROUNDS.map((scene) => ({
    id: scene.id,
    label: scene.label,
    category: scene.category,
    image: scene[atmosphere],
  }));
}

export function getMuniScene(
  lookId: string,
  backgroundId: string,
  atmosphere: SceneAtmosphere
) {
  const scene = MUNI_BACKGROUNDS.find((item) => item.id === backgroundId) ?? MUNI_BACKGROUNDS[0];
  return {
    look: outfits.find((item) => item.id === lookId) ?? poses.find((item) => item.id === lookId) ?? outfits[0],
    background: { id: scene.id, label: scene.label, image: scene[atmosphere] },
  };
}

export function getDashboardMuniScene(
  lookId: string,
  backgroundId: string,
  atmosphere: SceneAtmosphere
) {
  const scene = MUNI_BACKGROUNDS.find((item) => item.id === backgroundId) ?? MUNI_BACKGROUNDS[0];
  return {
    look: dashboardOutfits.find((item) => item.id === lookId) ?? dashboardOutfits[0],
    background: { id: scene.id, label: scene.label, image: scene[atmosphere] },
  };
}
