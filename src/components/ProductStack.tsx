import { Image } from "expo-image";
import { useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import {
  Animated,
  Easing,
  PanResponder,
  Platform,
  Pressable,
  View,
} from "react-native";
import type { Product } from "../data";
import { useViewport } from "./PhoneFrame";
import { fitVisible } from "../imageFit";
import { GroundShadow } from "./ui";

const RANGE = [-1, 0, 1, 2, 3];
const SCALE = [1.12, 1, 0.66, 0.4, 0.22];
const DX = [-380, 0, 100, 158, 190]; // from the front product's centre
const LIFT = [-30, 0, 262, 430, 520]; // how far each one sits above the front one
const OPACITY = [0, 1, 1, 1, 0];
const SWIPE = 250; // px of drag per product
const ENTER_MS = 520;
const ENTER_GAP = 130; // delay between one product and the next sliding in
const ENTER_WAIT = 220; // let the screen's own dissolve (300 ms) get mostly done first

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
  onIndexChange?: (i: number) => void;
  onOpen: (p: Product) => void;
  onFrontRect?: (r: FrontRect) => void;
}) => {
  const { width } = useViewport();
  const u = Math.min(width, 500) / 430; // 1 unit = 1px in the 430px-wide design
  const [h, setH] = useState(0);
  const pos = useRef(new Animated.Value(initialIndex)).current;
  const current = useRef(initialIndex);
  const target = useRef(initialIndex); // where the spring is heading
  const start = useRef(0); // index when the current drag began (current changes live while dragging)
  const axis = useRef<"x" | "y">("x"); // which way the current drag is going
  const dragging = useRef(false); // the browser still fires a click after a drag, which must not open a product
  const root = useRef<ComponentRef<typeof View>>(null);
  const last = items.length - 1;
  const boxW = 290 * u; // visible size of the front product in the design: ~270-300 x ~325-473
  const boxH = 470 * u;
  const baseline = 54 * u;

  // one 0 -> 1 value per product for the slide-in from the right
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
          delay:
            ENTER_WAIT + Math.max(0, Math.min(i - initialIndex, 3)) * ENTER_GAP,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [h, enter, initialIndex]);

  const settle = (to: number) => {
    const t = Math.max(0, Math.min(last, to));
    target.current = t;
    Animated.spring(pos, {
      toValue: t,
      useNativeDriver: true,
      friction: 9,
      tension: 70,
    }).start();
  };

  useEffect(() => {
    const id = pos.addListener(({ value }) => {
      const i = Math.max(0, Math.min(last, Math.round(value)));
      if (i !== current.current) {
        current.current = i;
        onIndexChange?.(i);
      }
    });
    return () => pos.removeListener(id);
  }, [pos, last, onIndexChange]);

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
          start.current = current.current;
        },
        // dragging left or up moves on to the next product
        onPanResponderMove: (_, g) =>
          pos.setValue(
            Math.max(
              -0.25,
              Math.min(
                last + 0.25,
                start.current - (axis.current === "x" ? g.dx : g.dy) / SWIPE,
              ),
            ),
          ),
        onPanResponderRelease: (_, g) => {
          const d = axis.current === "x" ? g.dx : g.dy;
          const v = axis.current === "x" ? g.vx : g.vy;
          const raw = start.current - d / SWIPE;
          // a quick flick commits to the next/previous product, a slow drag snaps to the nearest
          const flick = Math.abs(v) > 0.4;
          settle(
            flick
              ? v < 0
                ? Math.ceil(raw)
                : Math.floor(raw)
              : Math.round(raw),
          );
          setTimeout(() => (dragging.current = false), 80);
        },
        onPanResponderTerminate: () => {
          settle(current.current);
          setTimeout(() => (dragging.current = false), 80);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [last],
  );

  // Mouse wheel / trackpad scrolling (web). One notch or flick moves one product; a trackpad's
  // long tail of small events is ignored until it dies down so it doesn't skip several.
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
      const discrete = Math.abs(d) >= 80; // a mouse wheel notch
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
  }, [last]);

  return (
    <View
      ref={root}
      style={{ flex: 1 }}
      onLayout={(e) => {
        const { y, height } = e.nativeEvent.layout;
        setH(height);
        onFrontRect?.({
          cx: 177 * u,
          cy: y + (height - baseline - boxH) + boxH / 2,
          w: boxW,
          h: boxH,
        });
      }}
      {...pan.panHandlers}
    >
      {h > 0 &&
        items.map((p, i) => {
          const rel = Animated.subtract(i, pos);
          const scale = rel.interpolate({
            inputRange: RANGE,
            outputRange: SCALE,
            extrapolate: "clamp",
          });
          // the slide-in from the right is added on top of the cascade position
          const translateX = Animated.add(
            rel.interpolate({
              inputRange: RANGE,
              outputRange: DX.map((v) => v * u),
              extrapolate: "clamp",
            }),
            Animated.multiply(Animated.subtract(1, enter[i]), 470 * u),
          );
          // scale around the bottom edge so the products stand on the same cascade line
          const translateY = rel.interpolate({
            inputRange: RANGE,
            outputRange: LIFT.map(
              (l, k) => -l * u + (boxH * (1 - SCALE[k])) / 2,
            ),
            extrapolate: "clamp",
          });
          const opacity = rel.interpolate({
            inputRange: RANGE,
            outputRange: OPACITY,
            extrapolate: "clamp",
          });
          return (
            <Animated.View
              key={p.id}
              style={{
                position: "absolute",
                left: 177 * u - boxW / 2,
                top: h - baseline - boxH,
                width: boxW,
                height: boxH,
                zIndex: items.length - i,
                opacity,
                transform: [{ translateX }, { translateY }, { scale }],
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${p.title} ${p.subtitle}`}
                style={{ flex: 1 }}
                onPress={() =>
                  !dragging.current &&
                  (i === current.current ? onOpen(p) : settle(i))
                }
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
