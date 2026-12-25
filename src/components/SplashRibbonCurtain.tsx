import { useMemo } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

type Props = {
  progress: Animated.Value;
};

/**
 * Generates a tapered petal-spiral SVG path (exact Double-Helix Bloom silhouette)
 * once at mount so the entire animation runs at 60/120fps on the native GPU driver.
 */
function buildHelixPetalPath(sign: 1 | -1): string {
  const cx = 220;
  const cy = 220;
  const steps = 34;
  const outer: string[] = [];
  const inner: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * 5.2 - 0.65;
    const r = 18 + Math.pow(t, 0.92) * 188;
    const halfW = 4 + Math.pow(t, 1.25) * 46;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);

    const ox = cx + sign * cos * (r + halfW);
    const oy = cy + sign * sin * (r + halfW) * 1.12;
    const ix = cx + sign * cos * Math.max(4, r - halfW);
    const iy = cy + sign * sin * Math.max(4, r - halfW) * 1.12;

    outer.push(`${i === 0 ? 'M' : 'L'}${ox.toFixed(1)} ${oy.toFixed(1)}`);
    inner.unshift(`L${ix.toFixed(1)} ${iy.toFixed(1)}`);
  }

  return `${outer.join(' ')} ${inner.join(' ')} Z`;
}

function buildHelixSpinePath(sign: 1 | -1): string {
  const cx = 220;
  const cy = 220;
  const steps = 34;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * 5.2 - 0.65;
    const r = 18 + Math.pow(t, 0.92) * 188;
    const x = cx + sign * Math.cos(ang) * r;
    const y = cy + sign * Math.sin(ang) * r * 1.12;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

/**
 * Option B2 — Double-Helix Bloom:
 * Brief tight coil wind-up followed by twin sweeping petal-spiral satin ribbons
 * that bloom outward to fill the screen at locked 60fps (100% useNativeDriver).
 */
export function SplashRibbonCurtain({ progress }: Props) {
  const paths = useMemo(
    () => ({
      topPetal: buildHelixPetalPath(1),
      botPetal: buildHelixPetalPath(-1),
      topSpine: buildHelixSpinePath(1),
      botSpine: buildHelixSpinePath(-1),
    }),
    []
  );

  const helixStyle = {
    opacity: progress.interpolate({
      inputRange: [0, 0.14, 0.24, 1],
      outputRange: [0, 0.5, 1, 1],
      extrapolate: 'clamp',
    }),
    transform: [
      // Tight coil wind-up (-26deg) then wide sweeping petal bloom (+235deg)
      {
        rotate: progress.interpolate({
          inputRange: [0, 0.2, 1],
          outputRange: ['0deg', '-26deg', '235deg'],
          extrapolate: 'clamp',
        }),
      },
      {
        scaleX: progress.interpolate({
          inputRange: [0, 0.2, 0.55, 1],
          outputRange: [0.32, 0.26, 1.35, 4.6],
          extrapolate: 'clamp',
        }),
      },
      {
        scaleY: progress.interpolate({
          inputRange: [0, 0.2, 0.55, 1],
          outputRange: [0.34, 0.28, 1.5, 5.4],
          extrapolate: 'clamp',
        }),
      },
    ],
  };

  const bloomCoreStyle = {
    opacity: progress.interpolate({
      inputRange: [0, 0.42, 0.85, 1],
      outputRange: [0, 0, 0.96, 1],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        scale: progress.interpolate({
          inputRange: [0, 0.42, 1],
          outputRange: [0.2, 0.4, 7.5],
          extrapolate: 'clamp',
        }),
      },
    ],
  };

  return (
    <View style={styles.root} pointerEvents="none">
      {/* Silky radial violet core sealing the viewport as the petals bloom */}
      <Animated.View style={[styles.layer, bloomCoreStyle]} renderToHardwareTextureAndroid shouldRasterizeIOS>
        <Svg width={220} height={220} viewBox="0 0 220 220">
          <Defs>
            <RadialGradient id="b2Core" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#A855F7" stopOpacity={1} />
              <Stop offset="55%" stopColor="#6D28D9" stopOpacity={0.98} />
              <Stop offset="100%" stopColor="#3B0764" stopOpacity={0.96} />
            </RadialGradient>
          </Defs>
          <Circle cx="110" cy="110" r="106" fill="url(#b2Core)" />
        </Svg>
      </Animated.View>

      {/* Twin Double-Helix Bloom satin petals */}
      <Animated.View style={[styles.layer, helixStyle]} renderToHardwareTextureAndroid shouldRasterizeIOS>
        <Svg width={440} height={440} viewBox="0 0 440 440">
          <Defs>
            <LinearGradient id="b2Top" x1="0" y1="0.85" x2="1" y2="0.15">
              <Stop offset="0%" stopColor="#AD22D6" />
              <Stop offset="45%" stopColor="#E743F2" />
              <Stop offset="85%" stopColor="#F5D0FE" />
              <Stop offset="100%" stopColor="#FAE8FF" />
            </LinearGradient>
            <LinearGradient id="b2Bot" x1="1" y1="0.15" x2="0" y2="0.85">
              <Stop offset="0%" stopColor="#4C1D95" />
              <Stop offset="45%" stopColor="#7E22CE" />
              <Stop offset="85%" stopColor="#C084FC" />
              <Stop offset="100%" stopColor="#E9D5FF" />
            </LinearGradient>
          </Defs>

          <Path d={paths.topPetal} fill="url(#b2Top)" />
          <Path d={paths.botPetal} fill="url(#b2Bot)" />
          <Path d={paths.topSpine} stroke="#FFF5FF" strokeWidth={5} strokeOpacity={0.55} strokeLinecap="round" fill="none" />
          <Path d={paths.botSpine} stroke="#F5D0FE" strokeWidth={5} strokeOpacity={0.45} strokeLinecap="round" fill="none" />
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
    overflow: 'hidden',
  },
  layer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
