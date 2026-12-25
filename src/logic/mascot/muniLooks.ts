import type { ImageSourcePropType } from 'react-native';
import type { ThemeMode } from '../../styles/theme';
import { MASCOT_IMAGES } from './mascotConfig';

export type BackgroundCategory = 'Everyday' | 'Philippines' | 'Asia' | 'Landmarks';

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

type SceneEntry = {
  id: string;
  label: string;
  category: BackgroundCategory;
  light: ImageSourcePropType;
  dark: ImageSourcePropType;
};

const backgrounds: SceneEntry[] = [
  {
    id: 'city-park', label: 'City Park', category: 'Everyday',
    light: require('../../../assets/Backgrounds/background-day/city-park.png'),
    dark: require('../../../assets/Backgrounds/background-night/city-park.png'),
  },
  {
    id: 'modern-house', label: 'Modern House', category: 'Everyday',
    light: require('../../../assets/Backgrounds/background-day/modern-house.png'),
    dark: require('../../../assets/Backgrounds/background-night/modern-house.png'),
  },
  {
    id: 'eiffel-tower', label: 'Eiffel Tower', category: 'Landmarks',
    light: require('../../../assets/Backgrounds/background-day/eiffel-tower.png'),
    dark: require('../../../assets/Backgrounds/background-night/eiffel-tower.png'),
  },
  {
    id: 'big-ben', label: 'Big Ben', category: 'Landmarks',
    light: require('../../../assets/Backgrounds/background-day/big-ben.png'),
    dark: require('../../../assets/Backgrounds/background-night/big-ben.png'),
  },
  {
    id: 'colosseum', label: 'Colosseum', category: 'Landmarks',
    light: require('../../../assets/Backgrounds/background-day/colosseum.png'),
    dark: require('../../../assets/Backgrounds/background-night/colosseum.png'),
  },
  {
    id: 'statue-of-liberty', label: 'Statue of Liberty', category: 'Landmarks',
    light: require('../../../assets/Backgrounds/background-day/statue-of-liberty.png'),
    dark: require('../../../assets/Backgrounds/background-night/statue-of-liberty.png'),
  },
  {
    id: 'sydney-opera-house', label: 'Sydney Opera', category: 'Landmarks',
    light: require('../../../assets/Backgrounds/background-day/sydney-opera-house.png'),
    dark: require('../../../assets/Backgrounds/background-night/sydney-opera-house.png'),
  },
  {
    id: 'taj-mahal', label: 'Taj Mahal', category: 'Landmarks',
    light: require('../../../assets/Backgrounds/background-day/taj-mahal.png'),
    dark: require('../../../assets/Backgrounds/background-night/taj-mahal.png'),
  },
  {
    id: 'mayon', label: 'Mayon', category: 'Philippines',
    light: require('../../../assets/Backgrounds/background-day/mayon.png'),
    dark: require('../../../assets/Backgrounds/background-night/mayon.png'),
  },
  {
    id: 'banaue', label: 'Banaue', category: 'Philippines',
    light: require('../../../assets/Backgrounds/background-day/banaue.png'),
    dark: require('../../../assets/Backgrounds/background-night/banaue.png'),
  },
  {
    id: 'palawan-beach', label: 'Palawan Beach', category: 'Philippines',
    light: require('../../../assets/Backgrounds/background-day/palawan-beach.png'),
    dark: require('../../../assets/Backgrounds/background-night/palawan-beach.png'),
  },
  {
    id: 'baguio-pine-overlook', label: 'Baguio Pine', category: 'Philippines',
    light: require('../../../assets/Backgrounds/background-day/baguio-pine-overlook.png'),
    dark: require('../../../assets/Backgrounds/background-night/baguio-pine-overlook.png'),
  },
  {
    id: 'bohol-chocolate-hills', label: 'Chocolate Hills', category: 'Philippines',
    light: require('../../../assets/Backgrounds/background-day/bohol-chocolate-hills.png'),
    dark: require('../../../assets/Backgrounds/background-night/bohol-chocolate-hills.png'),
  },
  {
    id: 'hong-kong', label: 'Hong Kong', category: 'Asia',
    light: require('../../../assets/Backgrounds/background-day/hong-kong.png'),
    dark: require('../../../assets/Backgrounds/background-night/hong-kong.png'),
  },
  {
    id: 'japan', label: 'Japan', category: 'Asia',
    light: require('../../../assets/Backgrounds/background-day/japan.png'),
    dark: require('../../../assets/Backgrounds/background-night/japan.png'),
  },
  {
    id: 'kyoto-bamboo-grove', label: 'Kyoto Bamboo', category: 'Asia',
    light: require('../../../assets/Backgrounds/background-day/kyoto-bamboo-grove.png'),
    dark: require('../../../assets/Backgrounds/background-night/kyoto-bamboo-grove.png'),
  },
  {
    id: 'seoul-hanok-village', label: 'Seoul Hanok', category: 'Asia',
    light: require('../../../assets/Backgrounds/background-day/seoul-hanok-village.png'),
    dark: require('../../../assets/Backgrounds/background-night/seoul-hanok-village.png'),
  },
  {
    id: 'singapore-gardens', label: 'Singapore', category: 'Asia',
    light: require('../../../assets/Backgrounds/background-day/singapore-gardens.png'),
    dark: require('../../../assets/Backgrounds/background-night/singapore-gardens.png'),
  },
  {
    id: 'taiwan', label: 'Taiwan', category: 'Asia',
    light: require('../../../assets/Backgrounds/background-day/taiwan.png'),
    dark: require('../../../assets/Backgrounds/background-night/taiwan.png'),
  },
];

export function getMuniBackgrounds(themeMode: ThemeMode): MuniOption[] {
  return backgrounds.map(scene => ({
    id: scene.id,
    label: scene.label,
    category: scene.category,
    image: scene[themeMode],
  }));
}

export function getMuniScene(lookId: string, backgroundId: string, themeMode: ThemeMode) {
  const scene = backgrounds.find(item => item.id === backgroundId) ?? backgrounds[0];
  return {
    look: outfits.find(item => item.id === lookId) ?? poses.find(item => item.id === lookId) ?? outfits[0],
    background: { id: scene.id, label: scene.label, image: scene[themeMode] },
  };
}

export function getDashboardMuniScene(lookId: string, backgroundId: string, themeMode: ThemeMode) {
  const scene = backgrounds.find(item => item.id === backgroundId) ?? backgrounds[0];
  return {
    look: dashboardOutfits.find(item => item.id === lookId) ?? dashboardOutfits[0],
    background: { id: scene.id, label: scene.label, image: scene[themeMode] },
  };
}
