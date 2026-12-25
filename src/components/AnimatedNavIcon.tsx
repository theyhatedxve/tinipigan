import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { G, Line, Path, Rect } from 'react-native-svg';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedG = Animated.createAnimatedComponent(G);

export type NavIconRoute = 'index' | 'notes' | 'tasks' | 'calendar' | 'folders';

type Props = {
  route: NavIconRoute;
  color: string;
  size: number;
  strokeWidth?: number;
  trigger: number;
  reduceMotion: boolean;
};

export function AnimatedNavIcon({
  route,
  color,
  size,
  strokeWidth = 2,
  trigger,
  reduceMotion,
}: Props) {
  const [p1] = useState(() => new Animated.Value(1));
  const [p2] = useState(() => new Animated.Value(1));
  const [p3] = useState(() => new Animated.Value(1));
  const [pop] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (trigger === 0 || reduceMotion) {
      p1.setValue(1);
      p2.setValue(1);
      p3.setValue(1);
      pop.setValue(1);
      return;
    }

    p1.setValue(0);
    p2.setValue(0);
    p3.setValue(0);
    pop.setValue(0.86);

    const anim = Animated.parallel([
      Animated.spring(pop, {
        toValue: 1,
        tension: 210,
        friction: 11,
        useNativeDriver: true,
      }),
      Animated.stagger(85, [
        Animated.timing(p1, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(p2, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(p3, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
    ]);
    anim.start();
    return () => anim.stop();
  }, [p1, p2, p3, pop, reduceMotion, trigger]);

  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  return (
    <Animated.View style={{ transform: [{ scale: pop }] }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {route === 'index' ? (
          // House build animation: walls rise -> roof draws on -> door builds.
          <>
            <AnimatedPath
              {...common}
              d="M5 10.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8.5"
              strokeDasharray="36"
              strokeDashoffset={p1.interpolate({ inputRange: [0, 1], outputRange: [36, 0] })}
            />
            <AnimatedPath
              {...common}
              d="M3 10.5L12 3l9 7.5"
              strokeDasharray="28"
              strokeDashoffset={p2.interpolate({ inputRange: [0, 1], outputRange: [28, 0] })}
            />
            <AnimatedPath
              {...common}
              d="M9.5 21v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6"
              strokeDasharray="18"
              strokeDashoffset={p3.interpolate({ inputRange: [0, 1], outputRange: [18, 0] })}
            />
          </>
        ) : null}

        {route === 'notes' ? (
          // Writing animation: page + 2 lines write across while pen glides right.
          <>
            <Path
              {...common}
              d="M15 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"
            />
            <AnimatedLine
              {...common}
              x1="8" y1="9" x2="13" y2="9"
              strokeDasharray="6"
              strokeDashoffset={p1.interpolate({ inputRange: [0, 1], outputRange: [6, 0] })}
            />
            <AnimatedLine
              {...common}
              x1="8" y1="13" x2="15" y2="13"
              strokeDasharray="8"
              strokeDashoffset={p2.interpolate({ inputRange: [0, 1], outputRange: [8, 0] })}
            />
            <AnimatedLine
              {...common}
              x1="8" y1="17" x2="12" y2="17"
              strokeDasharray="5"
              strokeDashoffset={p3.interpolate({ inputRange: [0, 1], outputRange: [5, 0] })}
            />
            <AnimatedG
              translateX={p2.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-3, 1.5, 0] })}
              translateY={p2.interpolate({ inputRange: [0, 0.5, 1], outputRange: [2, -1, 0] })}
            >
              <Path {...common} d="M18.5 3.5a1.8 1.8 0 0 1 2.5 2.5L15 12l-3 1 1-3 5.5-6.5Z" />
            </AnimatedG>
          </>
        ) : null}

        {route === 'tasks' ? (
          // Tasks check-off animation: box draws -> checkmark strokes cleanly.
          <>
            <AnimatedRect
              {...common}
              x="3.5" y="3.5" width="17" height="17" rx="4"
              strokeDasharray="68"
              strokeDashoffset={p1.interpolate({ inputRange: [0, 1], outputRange: [22, 0] })}
            />
            <AnimatedPath
              {...common}
              d="M8.5 12.2l2.4 2.4 4.8-5.2"
              strokeDasharray="14"
              strokeDashoffset={p2.interpolate({ inputRange: [0, 1], outputRange: [14, 0] })}
            />
          </>
        ) : null}

        {route === 'calendar' ? (
          // Calendar flip animation: frame + rings bounce + date lines draw in.
          <>
            <Rect {...common} x="3" y="5" width="18" height="16" rx="3" />
            <AnimatedG translateY={p1.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-2.5, 0.6, 0] })}>
              <Line {...common} x1="8" y1="3" x2="8" y2="7" />
              <Line {...common} x1="16" y1="3" x2="16" y2="7" />
            </AnimatedG>
            <AnimatedLine
              {...common}
              x1="3" y1="10" x2="21" y2="10"
              strokeDasharray="18"
              strokeDashoffset={p1.interpolate({ inputRange: [0, 1], outputRange: [18, 0] })}
            />
            <AnimatedLine
              {...common}
              x1="8" y1="14" x2="11" y2="14"
              strokeDasharray="4"
              strokeDashoffset={p2.interpolate({ inputRange: [0, 1], outputRange: [4, 0] })}
            />
            <AnimatedLine
              {...common}
              x1="14" y1="14" x2="16.5" y2="14"
              strokeDasharray="4"
              strokeDashoffset={p3.interpolate({ inputRange: [0, 1], outputRange: [4, 0] })}
            />
            <AnimatedLine
              {...common}
              x1="8" y1="17.5" x2="13" y2="17.5"
              strokeDasharray="6"
              strokeDashoffset={p3.interpolate({ inputRange: [0, 1], outputRange: [6, 0] })}
            />
          </>
        ) : null}

        {route === 'folders' ? (
          // Folder open animation: back tab + front flap lifts and settles.
          <>
            <Path
              {...common}
              d="M3 7a2 2 0 0 1 2-2h4.2l1.8 2H19a2 2 0 0 1 2 2v1"
            />
            <AnimatedG
              translateY={p2.interpolate({ inputRange: [0, 0.45, 1], outputRange: [2, -1.8, 0] })}
            >
              <AnimatedPath
                {...common}
                d="M3 10h18l-1.4 8.2a2 2 0 0 1-2 1.8H6.4a2 2 0 0 1-2-1.8L3 10Z"
                strokeDasharray="56"
                strokeDashoffset={p1.interpolate({ inputRange: [0, 1], outputRange: [24, 0] })}
              />
            </AnimatedG>
          </>
        ) : null}
      </Svg>
    </Animated.View>
  );
}
