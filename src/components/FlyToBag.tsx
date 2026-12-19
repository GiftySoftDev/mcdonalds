import { Image } from "expo-image";
import { useCallback, useEffect, useRef, useState, type ReactElement } from "react";
import { Animated, Easing, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fitVisible, type Meta } from "../imageFit";

/**
 * Bag feedback. Adding: a copy of the product slides diagonally up and to the right, shrinking
 * into the bag icon in the header. Removing (`reverse: true`): the same flight the other way, a
 * copy leaves the bag and slides back down to the product, growing as it goes.
 *
 *   const { fly, layer } = useFlyToBag();
 *   ...
 *   fly({ image, meta, cx, cy, w, h, fromScale: 1 }); // cx/cy: centre of the product on this screen
 *   return <View>...{layer}</View>;  // render `layer` last, inside the screen's root view
 */
export interface Shot {
  image: number;
  meta: Meta;
  /** Centre of the product, in the screen's own coordinates */
  cx: number;
  cy: number;
  /** Size of the box the product is drawn in, before `fromScale` */
  w: number;
  h: number;
  fromScale: number;
  /** Fly from the bag to the product instead of from the product to the bag */
  reverse?: boolean;
}

const FLIGHT_MS = 700;
const END_SCALE = 0.1;

const Flight = ({
  shot,
  toX,
  toY,
  onDone,
}: {
  shot: Shot;
  toX: number;
  toY: number;
  onDone: () => void;
}) => {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(t, {
      toValue: 1,
      duration: FLIGHT_MS,
      easing: shot.reverse
        ? Easing.bezier(0.2, 0, 0.55, 1)
        : Easing.bezier(0.45, 0, 0.2, 1),
      useNativeDriver: true,
    }).start(({ finished }) => finished && onDone());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const line = (a: number, b: number) =>
    t.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  const { reverse } = shot;
  const dx = toX - shot.cx;
  const dy = toY - shot.cy;
  return (
    <Animated.View
      style={{
        position: "absolute",
        left: shot.cx - shot.w / 2,
        top: shot.cy - shot.h / 2,
        width: shot.w,
        height: shot.h,
        opacity: reverse
          ? t.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 1, 1, 0] })
          : t.interpolate({ inputRange: [0, 0.82, 1], outputRange: [1, 1, 0] }),
        transform: [
          { translateX: reverse ? line(dx, 0) : line(0, dx) },
          { translateY: reverse ? line(dy, 0) : line(0, dy) },
          {
            scale: reverse
              ? line(END_SCALE, shot.fromScale)
              : line(shot.fromScale, END_SCALE),
          },
        ],
      }}
    >
      <Image
        source={shot.image}
        contentFit="fill"
        style={fitVisible(shot.meta, shot.w, shot.h)}
      />
    </Animated.View>
  );
};

export const useFlyToBag = (): {
  fly: (shot: Shot) => void;
  layer: ReactElement;
} => {
  const [shots, setShots] = useState<(Shot & { id: number })[]>([]);
  const [width, setWidth] = useState(0);
  const seq = useRef(0);
  const { top } = useSafeAreaInsets();

  const fly = useCallback(
    (shot: Shot) => setShots((p) => [...p, { ...shot, id: ++seq.current }]),
    [],
  );

  // The bag icon sits in the header: 21px from the right edge, 25px wide, in a 44px row
  const toX = width - 21 - 12.5;
  const toY = Math.max(top, 20) + 14 + 22;

  const layer = (
    <View
      pointerEvents="none"
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, zIndex: 50 }}
    >
      {width > 0 &&
        shots.map((s) => (
          <Flight
            key={s.id}
            shot={s}
            toX={toX}
            toY={toY}
            onDone={() => setShots((p) => p.filter((x) => x.id !== s.id))}
          />
        ))}
    </View>
  );
  return { fly, layer };
};
