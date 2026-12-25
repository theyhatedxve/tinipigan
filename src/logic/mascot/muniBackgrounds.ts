import type { ImageSourcePropType } from 'react-native';

export type BackgroundCategory = 'Everyday' | 'Philippines' | 'Asia' | 'Landmarks';

export type SceneEntry = {
  id: string;
  label: string;
  category: BackgroundCategory;
  day: ImageSourcePropType;
  sunset: ImageSourcePropType;
  night: ImageSourcePropType;
  rainy: ImageSourcePropType;
};

export const MUNI_BACKGROUNDS: SceneEntry[] = [
  {
    id: 'city-park', label: 'City Park', category: 'Everyday',
    day: require('../../../assets/Backgrounds/background-day/city-park.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/city-park.png'),
    night: require('../../../assets/Backgrounds/background-night/city-park.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/city-park.png'),
  },
  {
    id: 'modern-house', label: 'Modern House', category: 'Everyday',
    day: require('../../../assets/Backgrounds/background-day/modern-house.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/modern-house.png'),
    night: require('../../../assets/Backgrounds/background-night/modern-house.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/modern-house.png'),
  },
  {
    id: 'eiffel-tower', label: 'Eiffel Tower', category: 'Landmarks',
    day: require('../../../assets/Backgrounds/background-day/eiffel-tower.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/eiffel-tower.png'),
    night: require('../../../assets/Backgrounds/background-night/eiffel-tower.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/eiffel-tower.png'),
  },
  {
    id: 'big-ben', label: 'Big Ben', category: 'Landmarks',
    day: require('../../../assets/Backgrounds/background-day/big-ben.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/big-ben.png'),
    night: require('../../../assets/Backgrounds/background-night/big-ben.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/big-ben.png'),
  },
  {
    id: 'colosseum', label: 'Colosseum', category: 'Landmarks',
    day: require('../../../assets/Backgrounds/background-day/colosseum.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/colosseum.png'),
    night: require('../../../assets/Backgrounds/background-night/colosseum.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/colosseum.png'),
  },
  {
    id: 'statue-of-liberty', label: 'Statue of Liberty', category: 'Landmarks',
    day: require('../../../assets/Backgrounds/background-day/statue-of-liberty.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/statue-of-liberty.png'),
    night: require('../../../assets/Backgrounds/background-night/statue-of-liberty.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/statue-of-liberty.png'),
  },
  {
    id: 'sydney-opera-house', label: 'Sydney Opera', category: 'Landmarks',
    day: require('../../../assets/Backgrounds/background-day/sydney-opera-house.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/sydney-opera-house.png'),
    night: require('../../../assets/Backgrounds/background-night/sydney-opera-house.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/sydney-opera-house.png'),
  },
  {
    id: 'taj-mahal', label: 'Taj Mahal', category: 'Landmarks',
    day: require('../../../assets/Backgrounds/background-day/taj-mahal.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/taj-mahal.png'),
    night: require('../../../assets/Backgrounds/background-night/taj-mahal.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/taj-mahal.png'),
  },
  {
    id: 'mayon', label: 'Mayon', category: 'Philippines',
    day: require('../../../assets/Backgrounds/background-day/mayon.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/mayon.png'),
    night: require('../../../assets/Backgrounds/background-night/mayon.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/mayon.png'),
  },
  {
    id: 'banaue', label: 'Banaue', category: 'Philippines',
    day: require('../../../assets/Backgrounds/background-day/banaue.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/banaue.png'),
    night: require('../../../assets/Backgrounds/background-night/banaue.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/banaue.png'),
  },
  {
    id: 'palawan-beach', label: 'Palawan Beach', category: 'Philippines',
    day: require('../../../assets/Backgrounds/background-day/palawan-beach.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/palawan-beach.png'),
    night: require('../../../assets/Backgrounds/background-night/palawan-beach.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/palawan-beach.png'),
  },
  {
    id: 'baguio-pine-overlook', label: 'Baguio Pine', category: 'Philippines',
    day: require('../../../assets/Backgrounds/background-day/baguio-pine-overlook.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/baguio-pine-overlook.png'),
    night: require('../../../assets/Backgrounds/background-night/baguio-pine-overlook.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/baguio-pine-overlook.png'),
  },
  {
    id: 'bohol-chocolate-hills', label: 'Chocolate Hills', category: 'Philippines',
    day: require('../../../assets/Backgrounds/background-day/bohol-chocolate-hills.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/bohol-chocolate-hills.png'),
    night: require('../../../assets/Backgrounds/background-night/bohol-chocolate-hills.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/bohol-chocolate-hills.png'),
  },
  {
    id: 'hong-kong', label: 'Hong Kong', category: 'Asia',
    day: require('../../../assets/Backgrounds/background-day/hong-kong.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/hong-kong.png'),
    night: require('../../../assets/Backgrounds/background-night/hong-kong.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/hong-kong.png'),
  },
  {
    id: 'japan', label: 'Japan', category: 'Asia',
    day: require('../../../assets/Backgrounds/background-day/japan.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/japan.png'),
    night: require('../../../assets/Backgrounds/background-night/japan.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/japan.png'),
  },
  {
    id: 'kyoto-bamboo-grove', label: 'Kyoto Bamboo', category: 'Asia',
    day: require('../../../assets/Backgrounds/background-day/kyoto-bamboo-grove.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/kyoto-bamboo-grove.png'),
    night: require('../../../assets/Backgrounds/background-night/kyoto-bamboo-grove.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/kyoto-bamboo-grove.png'),
  },
  {
    id: 'seoul-hanok-village', label: 'Seoul Hanok', category: 'Asia',
    day: require('../../../assets/Backgrounds/background-day/seoul-hanok-village.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/seoul-hanok-village.png'),
    night: require('../../../assets/Backgrounds/background-night/seoul-hanok-village.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/seoul-hanok-village.png'),
  },
  {
    id: 'singapore-gardens', label: 'Singapore', category: 'Asia',
    day: require('../../../assets/Backgrounds/background-day/singapore-gardens.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/singapore-gardens.png'),
    night: require('../../../assets/Backgrounds/background-night/singapore-gardens.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/singapore-gardens.png'),
  },
  {
    id: 'taiwan', label: 'Taiwan', category: 'Asia',
    day: require('../../../assets/Backgrounds/background-day/taiwan.png'),
    sunset: require('../../../assets/Backgrounds/background-sunset/taiwan.png'),
    night: require('../../../assets/Backgrounds/background-night/taiwan.png'),
    rainy: require('../../../assets/Backgrounds/background-rainy/taiwan.png'),
  },
];
