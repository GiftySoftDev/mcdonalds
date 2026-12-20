import { Image } from "expo-image";
import { useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { Animated, Easing, PanResponder, Platform, Pressable, View } from "react-native";
import type { Product } from "../data";
import { useViewport } from "./PhoneFrame";
import { fitVisible } from "../imageFit";
import { GroundShadow } from "./ui";

/**
 * Cascading product hero: the current product is large at the bottom left and the next two recede
 * behind it towards the top right.
 *
 * - Scroll up or down (mouse wheel, trackpad or a vertical swipe) to move to the next or previous
 *   product. A sideways swipe works too, and tapping a product behind brings it forward.
 * - The list loops: after the last product comes the first, and before the first comes the last.
 * - Tap the front product to open it.
 * - When the stack first appears the products slide in from the right, one after the other.
 *
 * `pos` is the position being shown. It is not limited to 0..n-1: every product works out where it
 * sits from `(index - pos)` wrapped into the list length, so scrolling past the end simply carries
 * on round to the start. Dragging and the settle animation share the same code path.
 */
const RANGE = [-1, 0, 1, 2, 3];
const SCALE = [1.12, 1, 0.66, 0.4, 0.22];
const DX = [-380, 0, 100, 158, 190]; // offset from the front product's centre
const LIFT = [-30, 0, 262, 430, 520]; // how far each product sits above the front one
const OPACITY = [0, 1, 1, 1, 0];
const SWIPE = 250; // px of drag per product
const ENTER_MS = 520;
const ENTER_GAP = 130; // delay between one product and the next sliding in
const ENTER_WAIT = 220; // lets the screen's own 300 ms dissolve get mostly done first

/** Where the front product sits, in the coordinates of the screen that holds the stack */
export interface FrontRect {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

export const ProductStack = ({
  items,
  initialIndex = 0,
  onIndexChange,
  onOpen,
  onFrontRect,
}: {
  items: Product[];
  initialIndex?: number;
  /** Called when the front product changes. `dir` is 1 when moving forwards, -1 when moving back */
  onIndexChange?: (i: number, dir: 1 | -1) => void;
  onOpen: (p: Product) => void;
  onFrontRect?: (r: FrontRect) => void;
}) => {
  const { width } = useViewport();
  const baseU = Math.min(width, 500) / 430;

  // Only shrink products on screens narrower than 360px
  const u = width <= 330 ? baseU * 0.7 : width <= 390 ? baseU * 0.94 : baseU;
  const n = items.length;
  const wrap = (v: number) => ((v % n) + n) % n;
  const [h, setH] = useState(0);
  const [front, setFront] = useState(wrap(initialIndex));
  const pos = useRef(new Animated.Value(initialIndex)).current;
  const raw = useRef(initialIndex); // rounded pos, not wrapped
  const target = useRef(initialIndex); // where the spring is heading
  const start = useRef(0); // raw when the current drag began
  const axis = useRef<"x" | "y">("x"); // direction of the current drag
  const dragging = useRef(false); // browsers fire a click after a drag, which must not open a product
  const root = useRef<ComponentRef<typeof View>>(null);
  const boxW = 290 * u; // visible size of the front product, about 270-300 x 325-473
  const boxH = 470 * u;
  const baseline = 54 * u;

  // one 0 -> 1 value per product for the slide in from the right
  const enter = useRef(items.map(() => new Animated.Value(0))).current;
  const entered = useRef(false);
  useEffect(() => {
    if (h <= 0 || entered.current) return;
    entered.current = true;
    Animated.parallel(
      enter.map((v, i) =>
        Animated.timing(v, {
          toValue: 1,
          duration: ENTER_MS,
          delay: ENTER_WAIT + Math.min((i - initialIndex + n) % n, 3) * ENTER_GAP,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [h, enter, initialIndex, n]);

  const settle = (to: number) => {
    target.current = to;
    Animated.spring(pos, {
      toValue: to,
      useNativeDriver: true,
      friction: 9,
      tension: 70,
    }).start();
  };

  useEffect(() => {
    const id = pos.addListener(({ value }) => {
      const r = Math.round(value);
      if (r === raw.current) return;
      const dir = r > raw.current ? 1 : -1;
      raw.current = r;
      const i = ((r % n) + n) % n;
      setFront(i);
      onIndexChange?.(i, dir);
    });
    return () => pos.removeListener(id);
  }, [pos, n, onIndexChange]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => {
          const ax = Math.abs(g.dx);
          const ay = Math.abs(g.dy);
          if (Math.max(ax, ay) <= 8) return false;
          axis.current = ax >= ay ? "x" : "y";
          return true;
        },
        onPanResponderGrant: () => {
          dragging.current = true;
          start.current = raw.current;
        },
        // dragging left or up moves on to the next product
        onPanResponderMove: (_, g) =>
          pos.setValue(start.current - (axis.current === "x" ? g.dx : g.dy) / SWIPE),
        onPanResponderRelease: (_, g) => {
          const d = axis.current === "x" ? g.dx : g.dy;
          const v = axis.current === "x" ? g.vx : g.vy;
          const to = start.current - d / SWIPE;
          // a quick flick goes to the next or previous product, a slow drag snaps to the nearest
          const flick = Math.abs(v) > 0.4;
          settle(flick ? (v < 0 ? Math.ceil(to) : Math.floor(to)) : Math.round(to));
          setTimeout(() => (dragging.current = false), 80);
        },
        onPanResponderTerminate: () => {
          settle(raw.current);
          setTimeout(() => (dragging.current = false), 80);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [n],
  );

  // Mouse wheel and trackpad scrolling (web). One notch or flick moves one product. A trackpad
  // keeps sending small events after the finger lifts, so those are ignored until they stop.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const el = root.current as unknown as HTMLElement | null;
    if (!el?.addEventListener) return;
    let acc = 0;
    let lastEvent = 0;
    let lockUntil = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = Date.now();
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const discrete = Math.abs(d) >= 80; // one mouse wheel notch
      if (now - lastEvent > 160) acc = 0;
      lastEvent = now;
      if (now < lockUntil) {
        if (!discrete) lockUntil = Math.max(lockUntil, now + 90);
        return;
      }
      acc += d;
      if (Math.abs(acc) >= 40) {
        settle(target.current + (acc > 0 ? 1 : -1));
        acc = 0;
        lockUntil = now + 380;
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  // Offset added before wrapping so the value passed to the modulo is never negative
  const OFFSET = n * 100;

  return (
    <View
      ref={root}
      style={{ flex: 1 }}
      onLayout={(e) => {
        const { y, height } = e.nativeEvent.layout;
        setH(height);
        onFrontRect?.({
          cx: width / 2,
          cy: y + (height - baseline - boxH + 45 * u) + boxH / 2,
          w: boxW,
          h: boxH,
        });
      }}
      {...pan.panHandlers}
    >
      {h > 0 &&
        items.map((p, i) => {
          // -1 = just passed, 0 = front, 1 and 2 = behind it, anything higher is hidden
          const rel = Animated.subtract(
            Animated.modulo(Animated.subtract(i + 1 + OFFSET, pos), n),
            1,
          );
          const scale = rel.interpolate({
            inputRange: RANGE,
            outputRange: SCALE,
            extrapolate: "clamp",
          });
          const translateX = Animated.add(
            rel.interpolate({
              inputRange: RANGE,
              outputRange: DX.map((v) => v * u),
              extrapolate: "clamp",
            }),
            Animated.multiply(Animated.subtract(1, enter[i]), 470 * u),
          );
          // products scale around their bottom edge so they stand on the same cascade line
          const translateY = rel.interpolate({
            inputRange: RANGE,
            outputRange: LIFT.map((l, k) => -l * u + (boxH * (1 - SCALE[k])) / 2),
            extrapolate: "clamp",
          });
          const opacity = rel.interpolate({
            inputRange: RANGE,
            outputRange: OPACITY,
            extrapolate: "clamp",
          });
          // stacking order follows the position: the front one above the ones behind it, and the
          // one that has just left above everything while it flies off
          const d = (i - front + n) % n;
          const zIndex = d === n - 1 ? n + 1 : n - d;
          return (
            <Animated.View
              key={p.id}
              style={{
                position: "absolute",
                left: (width - boxW) / 2,
                top: h - baseline - boxH + 45 * u,
                width: boxW,
                height: boxH,
                zIndex,
                opacity,
                transform: [{ translateX }, { translateY }, { scale }],
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${p.title} ${p.subtitle}`}
                style={{ flex: 1 }}
                onPress={() => {
                  if (dragging.current) return;
                  if (d === 0) onOpen(p);
                  else settle(raw.current + d);
                }}
              >
                <View
                  style={{
                    position: "absolute",
                    left: -boxW * 0.05,
                    right: -boxW * 0.05,
                    bottom: -14 * u,
                    height: 46 * u,
                  }}
                >
                  <GroundShadow width={boxW * 1.1} height={46 * u} />
                </View>
                <View pointerEvents="none" style={{ flex: 1 }}>
                  <Image
                    source={p.image}
                    contentFit="fill"
                    style={fitVisible(p.meta, boxW, boxH)}
                  />
                </View>
              </Pressable>
            </Animated.View>
          );
        })}
    </View>
  );
};
