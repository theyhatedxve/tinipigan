import type { ImageSourcePropType } from 'react-native';
import { MASCOT_IMAGES } from './mascotConfig';

export type MuniOption = { id: string; label: string; image: ImageSourcePropType };

export const outfits: MuniOption[] = [
  { id: 'welcome', label: 'Welcome', image: MASCOT_IMAGES.welcome },
  { id: 'lavender-hoodie', label: 'Lavender Hoodie', image: require('../../../assets/Outfits/lavender-hoodie.png') },
  { id: 'varsity', label: 'Varsity', image: require('../../../assets/Outfits/varsity.png') },
  { id: 'sundress', label: 'Sundress', image: require('../../../assets/Outfits/sundress.png') },
  { id: 'pinafore', label: 'Pinafore', image: require('../../../assets/Outfits/pinafore.png') },
  { id: 'raincoat', label: 'Raincoat', image: require('../../../assets/Outfits/raincoat.png') },
  { id: 'resort', label: 'Resort', image: require('../../../assets/Outfits/resort.png') },
];

export const poses: MuniOption[] = [
  { id: 'photographer', label: 'Photographer', image: require('../../../assets/Mascot/pose-pack/photographer.png') },
  { id: 'rainy-walk', label: 'Rainy Walk', image: require('../../../assets/Mascot/pose-pack/rainy-walk.png') },
  { id: 'reminder', label: 'Reminder', image: require('../../../assets/Mascot/pose-pack/reminder.png') },
  { id: 'thank-you', label: 'Thank You', image: require('../../../assets/Mascot/pose-pack/thank-you.png') },
  { id: 'thinking', label: 'Thinking', image: require('../../../assets/Mascot/pose-pack/thinking.png') },
  { id: 'victory', label: 'Victory', image: require('../../../assets/Mascot/pose-pack/victory.png') },
];

export const backgrounds: MuniOption[] = [
  { id: 'city-park', label: 'City Park', image: require('../../../assets/Backgrounds/background-day/city-park.png') },
  { id: 'mayon', label: 'Mayon', image: require('../../../assets/Backgrounds/background-day/mayon.png') },
  { id: 'banaue', label: 'Banaue', image: require('../../../assets/Backgrounds/background-day/banaue.png') },
  { id: 'palawan-beach', label: 'Palawan Beach', image: require('../../../assets/Backgrounds/background-day/palawan-beach.png') },
  { id: 'hong-kong', label: 'Hong Kong', image: require('../../../assets/Backgrounds/background-day/hong-kong.png') },
  { id: 'japan', label: 'Japan', image: require('../../../assets/Backgrounds/background-day/japan.png') },
  { id: 'taiwan', label: 'Taiwan', image: require('../../../assets/Backgrounds/background-day/taiwan.png') },
  { id: 'modern-house', label: 'Modern House', image: require('../../../assets/Backgrounds/background-day/modern-house.png') },
];

export function getMuniScene(lookId: string, backgroundId: string) {
  return {
    look: outfits.find(item => item.id === lookId) ?? poses.find(item => item.id === lookId) ?? outfits[0],
    background: backgrounds.find(item => item.id === backgroundId) ?? backgrounds[0],
  };
}
