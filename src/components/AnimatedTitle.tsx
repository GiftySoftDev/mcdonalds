import { useLayoutEffect, useRef, useState } from "react";
import { Animated, Easing, Text, View } from "react-native";
import type { Product } from "../data";
import { C, F, priceParts } from "../theme";

const TITLE_H = 58;
const PRICE_H = 38;
const PRICE_W = 100;
const MS = 420;

/**
 * Heading for the product stack. It animates whenever the product changes.
 *
 * Title and subtitle:
 * - scrolling down (direction 1): the new text slides in from the left and the old text slides
 *   out to the right
 * - scrolling up (direction -1): the new text starts small and faint in the top right corner of
 *   its container and grows towards its place, so it looks like it is coming from far away. The
 *   old text drifts out to the left.
 *
 * Price: rolls like a date picker. Scrolling down (direction 1) it rolls up, scrolling up
 * (direction -1) it rolls down.
 */
const Names = ({ p, header }: { p: Product; header?: boolean }) => (
  <>
    <Text
      numberOfLines={1}
      accessibilityRole={header ? "header" : undefined}
      style={{ fontFamily: F.s, fontSize: 30, lineHeight: 38, color: C.ink }}
    >
      {p.title}
    </Text>
    <Text style={{ fontFamily: F.r, fontSize: 16, lineHeight: 20, color: C.ink }}>
      {p.subtitle}
    </Text>
  </>
);

const Price = ({ p }: { p: Product }) => {
  const { main, pence } = priceParts(p.price);
  return (
    <>
      <Text
        style={{
          fontFamily: F.m,
          fontSize: 32,
          lineHeight: PRICE_H,
          color: C.ink,
        }}
      >
        {main}
      </Text>
      <Text style={{ fontFamily: F.m, fontSize: 14, color: C.ink }}>{pence}</Text>
    </>
  );
};

const NAMES_BOX = { position: "absolute", left: 0, right: 0, top: 0 } as const;
const PRICE_BOX = {
  position: "absolute",
  right: 0,
  top: 0,
  height: PRICE_H,
  flexDirection: "row",
  alignItems: "baseline",
} as const;

interface Shown {
  cur: Product;
  prev: Product | null;
  dir: 1 | -1;
}

export const AnimatedProductTitle = ({
  product,
  direction,
}: {
  product: Product;
  direction: 1 | -1;
}) => {
  const [shown, setShown] = useState<Shown>({
    cur: product,
    prev: null,
    dir: direction,
  });
  // the outgoing product stays mounted until the animation has finished
  if (product.id !== shown.cur.id) {
    setShown({ cur: product, prev: shown.cur, dir: direction });
  }
  const [w, setW] = useState(280);
  const t = useRef(new Animated.Value(1)).current;
  const { cur, prev, dir } = shown;

  useLayoutEffect(() => {
    if (!shown.prev) return;
    t.setValue(0);
    Animated.timing(t, {
      toValue: 1,
      duration: MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setShown((s) => (s.prev ? { ...s, prev: null } : s));
    });
  }, [shown.cur.id, shown.prev, t]);

  const range = (a: number, b: number, input = [0, 1]) =>
    t.interpolate({
      inputRange: input,
      outputRange: [a, b],
      extrapolate: "clamp",
    });

  const namesCur = !prev
    ? null
    : {
        opacity: range(0, 1, [0, 0.5]),
        transformOrigin: dir === 1 ? "left top" : "right top",
        transform: [
          { translateX: range(-dir * w * 0.12, 0) },
          { translateY: range(-10, 0) },
          { scale: range(0.28, 1) },
        ],
      };

  const namesPrev = {
    opacity: range(1, 0, [0, 0.45]),
    transform: [{ translateX: range(0, dir * w * 0.3) }],
  };

  const priceCur = prev
    ? {
        opacity: range(0, 1),
        transform: [{ translateY: range(dir * PRICE_H, 0) }],
      }
    : null;
  const pricePrev = {
    opacity: range(1, 0),
    transform: [{ translateY: range(0, -dir * PRICE_H) }],
  };

  return (
    <View
      style={{
        paddingHorizontal: 24,
        paddingTop: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
      }}
    >
      <View
        style={{
          flex: 1,
          height: TITLE_H,
          marginRight: 12,
          overflow: "hidden",
        }}
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
      >
        {prev && (
          <Animated.View style={[NAMES_BOX, namesPrev]}>
            <Names p={prev} />
          </Animated.View>
        )}
        <Animated.View style={[NAMES_BOX, namesCur]}>
          <Names p={cur} header />
        </Animated.View>
      </View>
      <View
        style={{
          width: PRICE_W,
          height: PRICE_H,
          marginRight: 19,
          overflow: "hidden",
        }}
      >
        {prev && (
          <Animated.View style={[PRICE_BOX, pricePrev]}>
            <Price p={prev} />
          </Animated.View>
        )}
        <Animated.View style={[PRICE_BOX, priceCur]}>
          <Price p={cur} />
        </Animated.View>
      </View>
    </View>
  );
};
