import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

type Props = {
  progress: Animated.Value;
};

/**
 * Animated vortex swirl that spins and expands from the center
 * to fill the entire screen after splash loading completes.
 */
export function SplashSwirlOverlay({ progress }: Props) {
  const outerStyle = {
    opacity: progress.interpolate({ inputRange: [0, 0.14, 0.85, 1], outputRange: [0, 0.95, 1, 1] }),
    transform: [
      { scale: progress.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.18, 1.3, 9.5] }) },
      { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '270deg'] }) },
    ],
  };

  const innerStyle = {
    opacity: progress.interpolate({ inputRange: [0, 0.18, 0.9, 1], outputRange: [0, 0.9, 1, 1] }),
    transform: [
      { scale: progress.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0.12, 1.15, 8.2] }) },
      { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-200deg'] }) },
    ],
  };

  const fillCoreStyle = {
    opacity: progress.interpolate({ inputRange: [0, 0.25, 0.72, 1], outputRange: [0, 0.65, 1, 1] }),
    transform: [
      { scale: progress.interpolate({ inputRange: [0, 0.45, 1], outputRange: [0.1, 1.5, 11] }) },
    ],
  };

  return (
    <View style={styles.root} pointerEvents="none">
      {/* Expanding luminous fill core */}
      <Animated.View style={[styles.layer, fillCoreStyle]}>
        <Svg width={220} height={220} viewBox="0 0 220 220">
          <Defs>
            <RadialGradient id="swirlCore" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#A855F7" stopOpacity={1} />
              <Stop offset="55%" stopColor="#6D28D9" stopOpacity={0.96} />
              <Stop offset="100%" stopColor="#2B0D4F" stopOpacity={0.92} />
            </RadialGradient>
          </Defs>
          <Circle cx="110" cy="110" r="106" fill="url(#swirlCore)" />
        </Svg>
      </Animated.View>

      {/* Outer clockwise spiral ribbon */}
      <Animated.View style={[styles.layer, outerStyle]}>
        <Svg width={240} height={240} viewBox="0 0 240 240">
          <Defs>
            <LinearGradient id="swirlArcA" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#E9D5FF" stopOpacity={0.95} />
              <Stop offset="50%" stopColor="#A855F7" stopOpacity={0.85} />
              <Stop offset="100%" stopColor="#4C1D95" stopOpacity={0.15} />
            </LinearGradient>
          </Defs>
          <Path
            d="M120 18 A102 102 0 0 1 218 148"
            stroke="url(#swirlArcA)"
            strokeWidth={18}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M120 222 A102 102 0 0 1 22 92"
            stroke="url(#swirlArcA)"
            strokeWidth={18}
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      </Animated.View>

      {/* Inner counter-rotating spiral ribbon */}
      <Animated.View style={[styles.layer, innerStyle]}>
        <Svg width={200} height={200} viewBox="0 0 200 200">
          <Defs>
            <LinearGradient id="swirlArcB" x1="100%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor="#F5D0FE" stopOpacity={0.92} />
              <Stop offset="60%" stopColor="#7C3AED" stopOpacity={0.8} />
              <Stop offset="100%" stopColor="#2E1065" stopOpacity={0.1} />
            </LinearGradient>
          </Defs>
          <Path
            d="M100 20 A80 80 0 0 1 178 118"
            stroke="url(#swirlArcB)"
            strokeWidth={14}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M100 180 A80 80 0 0 1 22 82"
            stroke="url(#swirlArcB)"
            strokeWidth={14}
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  layer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
