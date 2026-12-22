import { Image, type ImageSourcePropType } from 'react-native';

import {
  getMascotImageForMood,
  MASCOT_CONFIG,
} from '../logic/mascot/mascotConfig';
import type { MascotMood } from '../logic/mascot/mascotTypes';

type MascotAvatarProps = {
  mood?: MascotMood;
  source?: ImageSourcePropType;
  size: number;
};

export function MascotAvatar({
  mood = 'idle',
  source,
  size,
}: MascotAvatarProps) {
  return (
    <Image
      source={source ?? getMascotImageForMood(mood)}
      resizeMode="contain"
      accessibilityLabel={`${MASCOT_CONFIG.name} mascot`}
      style={{ width: size, height: size }}
    />
  );
}
