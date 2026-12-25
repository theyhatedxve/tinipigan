import { Animated, StyleSheet, View } from 'react-native';
import Svg, { ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

const VIEW_BOX = '184 211 840 860';

export type TinipiganSplashLogoProps = {
  size?: number;
  upperRibbon: Animated.Value;
  bar1: Animated.Value;
  bar2: Animated.Value;
  bar3: Animated.Value;
  lowerRibbon: Animated.Value;
  ringBurst: Animated.Value;
  floatAnim: Animated.Value;
  ribbonUntie?: Animated.Value;
};

// Renders the exact 5 vector layers from assets/SVG Logo/Tinipigan-Splash-Logo.svg with orbital ribbon unfurl and rising bars.
export function TinipiganSplashLogo({
  size = 160,
  upperRibbon,
  bar1,
  bar2,
  bar3,
  lowerRibbon,
  ringBurst,
  floatAnim,
  ribbonUntie,
}: TinipiganSplashLogoProps) {
  const barStyle = (val: Animated.Value, shift: number, index: number) => {
    const start = 0.12 + index * 0.05;
    const peak = start + 0.14;
    const end = start + 0.34;
    const popX = index === 0 ? -28 : index === 2 ? 28 : 0;
    const popTilt = index === 0 ? '-14deg' : index === 2 ? '14deg' : '0deg';

    const popTransforms = ribbonUntie
      ? [
          { translateX: ribbonUntie.interpolate({ inputRange: [0, start, peak, end, 1], outputRange: [0, 0, popX * 0.55, popX, popX], extrapolate: 'clamp' }) },
          { translateY: ribbonUntie.interpolate({ inputRange: [0, start, peak, end, 1], outputRange: [0, 0, -28, -82, -82], extrapolate: 'clamp' }) },
          { rotate: ribbonUntie.interpolate({ inputRange: [0, start, peak, end, 1], outputRange: ['0deg', '0deg', popTilt, popTilt, popTilt], extrapolate: 'clamp' }) },
          { scale: ribbonUntie.interpolate({ inputRange: [0, start, peak, end, 1], outputRange: [1, 1, 1.24, 0.35, 0.35], extrapolate: 'clamp' }) },
        ]
      : [];

    const barFade = ribbonUntie
      ? ribbonUntie.interpolate({ inputRange: [0, peak, end, 1], outputRange: [1, 1, 0, 0], extrapolate: 'clamp' })
      : 1;

    return [
      StyleSheet.absoluteFill,
      {
        opacity: ribbonUntie ? Animated.multiply(val, barFade) : val,
        transform: [
          { translateY: val.interpolate({ inputRange: [0, 1], outputRange: [shift, 0] }) },
          { scaleY: val.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) },
          ...popTransforms,
        ],
      },
    ];
  };

  // Option B2: Brief tight coil wind-up (0 -> 0.2), then bloom outward into the double-helix spiral.
  const upperUntieTransforms = ribbonUntie
    ? [
        { rotate: ribbonUntie.interpolate({ inputRange: [0, 0.2, 0.58, 1], outputRange: ['0deg', '-20deg', '58deg', '110deg'], extrapolate: 'clamp' }) },
        { scale: ribbonUntie.interpolate({ inputRange: [0, 0.2, 0.58, 1], outputRange: [1, 0.86, 1.45, 1.9], extrapolate: 'clamp' }) },
      ]
    : [];

  const lowerUntieTransforms = ribbonUntie
    ? [
        { rotate: ribbonUntie.interpolate({ inputRange: [0, 0.2, 0.58, 1], outputRange: ['0deg', '-20deg', '58deg', '110deg'], extrapolate: 'clamp' }) },
        { scale: ribbonUntie.interpolate({ inputRange: [0, 0.2, 0.58, 1], outputRange: [1, 0.86, 1.45, 1.9], extrapolate: 'clamp' }) },
      ]
    : [];

  const ribbonOpacity = ribbonUntie
    ? ribbonUntie.interpolate({ inputRange: [0, 0.28, 0.52, 1], outputRange: [1, 0.85, 0, 0], extrapolate: 'clamp' })
    : 1;

  const upperStyle = [
    StyleSheet.absoluteFill,
    {
      opacity: ribbonUntie ? Animated.multiply(upperRibbon, ribbonOpacity) : upperRibbon,
      transform: [
        { translateX: upperRibbon.interpolate({ inputRange: [0, 1], outputRange: [44, 0] }) },
        { translateY: upperRibbon.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) },
        { rotate: upperRibbon.interpolate({ inputRange: [0, 1], outputRange: ['14deg', '0deg'] }) },
        { scale: upperRibbon.interpolate({ inputRange: [0, 1], outputRange: [0.74, 1] }) },
        ...upperUntieTransforms,
      ],
    },
  ];

  const lowerStyle = [
    StyleSheet.absoluteFill,
    {
      opacity: ribbonUntie ? Animated.multiply(lowerRibbon, ribbonOpacity) : lowerRibbon,
      transform: [
        { translateX: lowerRibbon.interpolate({ inputRange: [0, 1], outputRange: [-44, 0] }) },
        { translateY: lowerRibbon.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) },
        { rotate: lowerRibbon.interpolate({ inputRange: [0, 1], outputRange: ['-14deg', '0deg'] }) },
        { scale: lowerRibbon.interpolate({ inputRange: [0, 1], outputRange: [0.74, 1] }) },
        ...lowerUntieTransforms,
      ],
    },
  ];

  const ringStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    opacity: ringBurst.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 0.6, 0] }),
    transform: [{ scale: ringBurst.interpolate({ inputRange: [0, 1], outputRange: [0.68, 1.72] }) }],
  };

  const floatStyle = {
    width: size,
    height: size,
    transform: [
      { translateY: floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) },
      { rotate: floatAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-1.2deg', '1.2deg', '-1.2deg'] }) },
      { scale: floatAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.028, 1] }) },
    ],
  };

  return (
    <Animated.View style={[styles.wrap, floatStyle]} accessible accessibilityLabel="Tinipigan logo">
      <Animated.View style={[styles.burstRing, ringStyle]} pointerEvents="none" />

      <View style={styles.layerHost}>
        {/* Layer 1: Upper ribbon */}
        <Animated.View style={upperStyle}>
          <Svg width={size} height={size} viewBox={VIEW_BOX}>
            <Defs>
              <LinearGradient id="back" x1="0" y1="0.7" x2="1" y2="0.12">
                <Stop stopColor="#6806a0" />
                <Stop offset="0.22" stopColor="#360753" />
                <Stop offset="0.53" stopColor="#580e80" />
                <Stop offset="1" stopColor="#d692f4" />
              </LinearGradient>
              <LinearGradient id="upper" x1="0.1" y1="0.85" x2="0.85" y2="0.13">
                <Stop stopColor="#e743f2" />
                <Stop offset="0.3" stopColor="#ad22d6" />
                <Stop offset="0.55" stopColor="#bc57e8" />
                <Stop offset="0.86" stopColor="#f5c7fc" />
                <Stop offset="1" stopColor="#e3a9f6" />
              </LinearGradient>
              <RadialGradient id="glint">
                <Stop stopColor="#fff" stopOpacity="0.9" />
                <Stop offset="0.32" stopColor="#ffe7ff" stopOpacity="0.55" />
                <Stop offset="1" stopColor="#ffe7ff" stopOpacity="0" />
              </RadialGradient>
              <ClipPath id="upper-bound">
                <Path d="M964 235C680 302 465 341 328 469C246 546 219 656 252 749C230 645 471 557 658 499C889 429 934 388 964 235Z" />
              </ClipPath>
            </Defs>
            <Path fill="url(#back)" d="M964 235C951 381 902 437 767 477C631 518 479 568 394 647C350 688 354 734 421 775L419 894C315 864 245 787 240 698C228 513 362 419 548 354C665 312 817 270 964 235Z" />
            <Path fill="#360653" opacity="0.24" d="M418 893C331 865 294 805 330 721C347 679 369 657 397 644C350 692 359 735 422 776Z" />
            <Path fill="url(#upper)" d="M964 235C680 302 465 341 328 469C246 546 219 656 252 749C229 639 440 543 667 475C891 409 937 377 964 235Z" />
            <Path fill="none" stroke="#f6c8ff" strokeWidth="3" opacity="0.66" d="M956 239C685 304 465 345 331 471C287 512 262 561 250 607" />
            <G clipPath="url(#upper-bound)">
              <Ellipse cx="320" cy="501" rx="17" ry="69" transform="rotate(36 320 501)" fill="url(#glint)" />
              <Ellipse cx="888" cy="354" rx="32" ry="67" transform="rotate(47 888 354)" fill="url(#glint)" />
              <Path d="M559 381C678 310 798 271 961 238C927 345 854 400 747 439C697 454 624 482 550 494C506 474 528 426 559 381Z" fill="#fbe0ff" opacity="0.08" />
            </G>
          </Svg>
        </Animated.View>

        {/* Layers 2-4: Elastic rising chart bars */}
        {[
          { id: 'b1', val: bar1, shift: 34, d: 'M418 908V709C418 673 448 654 489 654H521C551 654 567 672 567 703V873Z' },
          { id: 'b2', val: bar2, shift: 44, d: 'M592 867V626C592 589 618 569 660 569H686C715 569 733 587 733 620V825Z' },
          { id: 'b3', val: bar3, shift: 54, d: 'M757 825V547C757 509 785 485 829 485H849C881 485 898 503 898 536V756Z' },
        ].map((bar, idx) => (
          <Animated.View key={bar.id} style={barStyle(bar.val, bar.shift, idx)}>
            <Svg width={size} height={size} viewBox={VIEW_BOX}>
              <Defs>
                <LinearGradient id={`bar_${bar.id}`} x1="0.27" y1="0.01" x2="0.67" y2="1">
                  <Stop stopColor="#faddee" />
                  <Stop offset="0.15" stopColor="#e9aaf3" />
                  <Stop offset="0.51" stopColor="#ba53db" />
                  <Stop offset="1" stopColor="#6214a3" />
                </LinearGradient>
                <LinearGradient id={`rim_${bar.id}`} x1="0.14" y1="0" x2="0.85" y2="0.7">
                  <Stop stopColor="#ffdafa" />
                  <Stop offset="0.55" stopColor="#c567eb" />
                  <Stop offset="1" stopColor="#8418be" />
                </LinearGradient>
              </Defs>
              <Path d={bar.d} fill={`url(#bar_${bar.id})`} stroke={`url(#rim_${bar.id})`} strokeWidth="2.5" />
            </Svg>
          </Animated.View>
        ))}

        {/* Layer 5: Lower ribbon */}
        <Animated.View style={lowerStyle}>
          <Svg width={size} height={size} viewBox={VIEW_BOX}>
            <Defs>
              <LinearGradient id="front" x1="0.01" y1="0.88" x2="0.97" y2="0.27">
                <Stop stopColor="#9323e2" />
                <Stop offset="0.42" stopColor="#47066d" />
                <Stop offset="0.75" stopColor="#8d18c9" />
                <Stop offset="1" stopColor="#d68af7" />
              </LinearGradient>
              <LinearGradient id="satin" x1="0" y1="0.97" x2="0.9" y2="0.24">
                <Stop stopColor="#bc67f1" />
                <Stop offset="0.4" stopColor="#f8dbfc" />
                <Stop offset="0.63" stopColor="#e8b6f6" />
                <Stop offset="1" stopColor="#d58af3" />
              </LinearGradient>
            </Defs>
            <Path d="M276 1047C458 917 674 1057 853 951C967 883 1018 717 940 587C913 861 411 754 276 1047Z" fill="url(#front)" />
            <Path d="M276 1047C411 754 913 861 940 587C1004 738 838 857 671 897C495 939 376 937 276 1047Z" fill="url(#satin)" />
            <Path d="M281 1038C390 827 668 854 857 723" fill="none" stroke="#fff1ff" strokeWidth="3" opacity="0.49" />
            <Path d="M296 1035C458 921 679 1051 850 947C943 891 993 775 968 665" fill="none" stroke="#7a13ae" strokeWidth="3.5" opacity="0.5" />
          </Svg>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  layerHost: { width: '100%', height: '100%', position: 'relative' },
  burstRing: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'rgba(233, 180, 255, 0.72)',
    backgroundColor: 'rgba(168, 85, 247, 0.14)',
  },
});
