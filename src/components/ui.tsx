import heart from "@iconify-icons/lucide/heart";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  Easing,
  Pressable,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop } from "react-native-svg";
import { useStore } from "../store";
import { C, F, priceParts, shadow } from "../theme";
import type { Product } from "../data";
import { IconifyIcon } from "./IconifyIcon";

export const Icon = ({
  d,
  size = 24,
  color = C.ink,
  stroke = 1.5,
}: {
  d: string;
  size?: number;
  color?: string;
  stroke?: number;
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d={d}
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const P = {
  back: "M19 12H5M11 6l-6 6 6 6",
  arrow: "M5 12h14M13 6l6 6-6 6",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  close: "M6 6l12 12M18 6 6 18",
  check: "m5 12.5 4.5 4.5L19 7.5",
};

export const BagIcon = ({
  size = 25,
  color = C.ink,
}: {
  size?: number;
  color?: string;
}) => (
  <Svg width={size} height={size} viewBox="0 0 25 25" fill="none">
    <Path
      d="M0.5 8H24.5L23.2475 21.7715C23.1798 22.5169 22.8359 23.21 22.2833 23.7148C21.7307 24.2197 21.0094 24.4997 20.261 24.5H4.739C3.99056 24.4997 3.26925 24.2197 2.7167 23.7148C2.16414 23.21 1.82023 22.5169 1.7525 21.7715L0.5 8Z"
      stroke={color}
      strokeLinejoin="round"
    />
    <Path
      d="M6.5 11V6.5C6.5 4.9087 7.13214 3.38258 8.25736 2.25736C9.38258 1.13214 10.9087 0.5 12.5 0.5C14.0913 0.5 15.6174 1.13214 16.7426 2.25736C17.8679 3.38258 18.5 4.9087 18.5 6.5V11"
      stroke={color}
      strokeLinecap="round"
    />
  </Svg>
);

/** Drink size icon. `size` is the height. */
export const CupIcon = ({ size, color = C.ink }: { size: number; color?: string }) => (
  <Svg width={(size * 20) / 24} height={size} viewBox="0 0 20 24" fill="none">
    <Path
      d="M16.608 8.5H17.5V9C16.923 11.831 16.5 14.714 16.5 17.604V18.5H15.589M16.608 8.5C16.848 6.992 17.128 5.49 17.448 3.994C17.482 3.832 17.5 3.666 17.5 3.5H2.5C2.5 3.666 2.518 3.832 2.552 3.994C2.872 5.49 3.152 6.992 3.392 8.5H16.608ZM15.589 18.5C15.5297 19.8205 15.5 21.1422 15.5 22.464V23.5H4.5V22.464C4.5 21.141 4.47 19.82 4.411 18.5M15.589 18.5H4.411M4.411 18.5H3.5V17.604C3.5 14.714 3.077 11.831 2.5 9V8.5H3.391M0.5 3.5V3L1.086 2.707C1.99142 2.25425 2.6799 1.46037 3 0.5H17C17.3201 1.46037 18.0086 2.25425 18.914 2.707L19.5 3V3.5H0.5Z"
      stroke={color}
    />
  </Svg>
);

/** Burger size icon, drawn to match the cup icon's line weight */
export const BurgerIcon = ({ size, color = C.ink }: { size: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 11c0-4.2 3.6-7 8-7s8 2.8 8 7H4Z"
      stroke={color}
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
    <Path
      d="M2.5 14.2c1.4 1 2.4-1 3.8 0s2.4-1 3.8 0 2.4-1 3.8 0 2.4-1 3.8 0 2.4-1 3.8 0"
      stroke={color}
      strokeWidth={1.2}
      strokeLinecap="round"
    />
    <Path
      d="M4 17.2h16v.9a2.2 2.2 0 0 1-2.2 2.2H6.2A2.2 2.2 0 0 1 4 18.1v-.9Z"
      stroke={color}
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
  </Svg>
);

let shadowSeq = 0;

/** Soft elliptical floor shadow that sits under each product */
export const GroundShadow = ({
  width,
  height,
  opacity = 0.68,
}: {
  width: number;
  height: number;
  opacity?: number;
}) => {
  const [id] = useState(() => `ground-shadow-${++shadowSeq}`);

  // Expand the SVG canvas by 35% so the outer fade has plenty of room to dissolve completely
  const spread = 1.35;
  const w = width * spread;
  const h = height * spread;

  return (
    <Svg
      width={w}
      height={h}
      viewBox="0 0 100 20"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        marginLeft: -(w - width) / 2,
        marginTop: -(h - height) / 2,
      }}
    >
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor="#000" stopOpacity={opacity} />
          <Stop offset="0.35" stopColor="#000" stopOpacity={opacity * 0.55} />
          <Stop offset="0.65" stopColor="#000" stopOpacity={opacity * 0.18} />
          <Stop offset="0.85" stopColor="#000" stopOpacity={opacity * 0.04} />
          <Stop offset="1" stopColor="#000" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx="50" cy="10" rx="50" ry="10" fill={`url(#${id})`} />
    </Svg>
  );
};

export const Header = ({
  back = true,
  bag = true,
  center,
  title,
  fallback = "/menu",
  extra,
}: {
  back?: boolean;
  bag?: boolean;
  center?: ReactNode;
  /** Big left-aligned heading (used by the Menu screen) instead of the back button */
  title?: string;
  /** Where the back button goes when there is no history, e.g. after a page reload */
  fallback?: string;
  /** Extra control placed to the left of the bag, e.g. the heart on a product page */
  extra?: ReactNode;
}) => {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const { count } = useStore();
  return (
    <View
      style={{
        paddingTop: Math.max(top, 20) + 14,
        paddingHorizontal: 21,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 5,
      }}
    >
      {title ? (
        <Text
          accessibilityRole="header"
          style={{
            marginLeft: 4,
            fontFamily: F.b,
            fontSize: 32,
            lineHeight: 44,
            color: C.ink,
          }}
        >
          {title}
        </Text>
      ) : (
        <View style={{ width: 44, height: 44, justifyContent: "center" }}>
          {back && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={12}
              onPress={() =>
                router.canGoBack() ? router.back() : router.replace(fallback as "/menu")
              }
            >
              <Icon d={P.back} size={26} />
            </Pressable>
          )}
        </View>
      )}
      {center}
      <View
        style={{
          minWidth: 44,
          height: 44,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 18,
        }}
      >
        {extra}
        {bag && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Bag, ${count} items`}
            hitSlop={12}
            onPress={() => router.push("/cart")}
          >
            <BagIcon />
            {count > 0 && (
              <View
                style={{
                  position: "absolute",
                  top: -7,
                  right: -7,
                  minWidth: 17,
                  height: 17,
                  borderRadius: 9,
                  paddingHorizontal: 4,
                  backgroundColor: C.yellow,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontFamily: F.s, fontSize: 10, color: C.ink }}>
                  {count}
                </Text>
              </View>
            )}
          </Pressable>
        )}
      </View>
    </View>
  );
};

/** Heart that saves a product to the Saved screen */
export const HeartButton = ({ id }: { id: string }) => {
  const { saved, toggleSaved } = useStore();
  const on = saved.includes(id);
  const pop = useRef(new Animated.Value(1)).current;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={on ? "Remove from saved" : "Save for later"}
      accessibilityState={{ selected: on }}
      hitSlop={10}
      onPress={() => {
        toggleSaved(id);
        pop.setValue(0.8);
        Animated.timing(pop, {
          toValue: 1,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();
      }}
    >
      <Animated.View style={{ transform: [{ scale: pop }] }}>
        <IconifyIcon
          icon={heart}
          size={25}
          stroke={1.5}
          fill={on ? C.yellow : undefined}
        />
      </Animated.View>
    </Pressable>
  );
};

export const ProductTitle = ({ product }: { product: Product }) => {
  const { main, pence } = priceParts(product.price);
  return (
    <View
      style={{
        paddingHorizontal: 24,
        paddingTop: 10,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
      }}
    >
      <View style={{ flexShrink: 1, paddingRight: 12 }}>
        <Text
          numberOfLines={1}
          accessibilityRole="header"
          style={{
            fontFamily: F.b,
            fontSize: 32,
            lineHeight: 38,
            color: C.ink,
          }}
        >
          {product.title}
        </Text>
        <Text style={{ fontFamily: F.r, fontSize: 16, color: C.ink }}>
          {product.subtitle}
        </Text>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "baseline",
          marginRight: 19,
        }}
      >
        <Text
          style={{
            fontFamily: F.b,
            fontSize: 32,
            lineHeight: 38,
            color: C.ink,
          }}
        >
          {main}
        </Text>
        <Text style={{ fontFamily: F.m, fontSize: 14, color: C.ink }}>{pence}</Text>
      </View>
    </View>
  );
};

const ADD_W = 55;
const STEP_W = 88; // width of the "-" and quantity controls that open beside the "+"

/**
 * The round "+" button. Once the product is in the bag the white circle fades away and the
 * controls sit plainly on the screen: "-" on the left, the quantity in the middle, "+" on the right.
 * "-" at 1 takes the product out of the bag again.
 * Pass `qty` (how many of this product are in the bag) and `onMinus` to get the controls.
 */
export const AddButton = ({
  onPress,
  onMinus,
  qty = 0,
  style,
}: {
  onPress: () => void;
  onMinus?: () => void;
  qty?: number;
  style?: StyleProp<ViewStyle>;
}) => {
  const open = qty > 0;
  const grow = useRef(new Animated.Value(open ? 1 : 0)).current;
  const lastQty = useRef(qty);
  if (qty > 0) lastQty.current = qty; // keeps the number on screen while the controls close

  useEffect(() => {
    Animated.timing(grow, {
      toValue: open ? 1 : 0,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // width is animated
    }).start();
  }, [grow, open]);

  const width = grow.interpolate({
    inputRange: [0, 1],
    outputRange: [ADD_W, ADD_W + STEP_W],
  });
  const circle = grow.interpolate({
    inputRange: [0, 0.6],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });
  const press = ({ pressed }: { pressed: boolean }) => ({
    transform: [{ scale: pressed ? 0.92 : 1 }],
  });

  return (
    <Animated.View style={[{ width, height: 55 }, style]}>
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: ADD_W,
          height: 55,
          borderRadius: 28,
          backgroundColor: "#fff",
          opacity: circle,
          pointerEvents: "none",
          ...shadow,
        }}
      />
      <View
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          width: ADD_W + STEP_W,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <Animated.View
          style={{
            width: STEP_W,
            height: 55,
            flexDirection: "row",
            alignItems: "center",
            opacity: grow,
            pointerEvents: open ? "auto" : "none",
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Remove one from bag"
            onPress={onMinus}
            style={(s) => [
              {
                width: 48,
                height: 55,
                alignItems: "center",
                justifyContent: "center",
              },
              press(s),
            ]}
          >
            <Icon d={P.minus} size={22} stroke={1.6} />
          </Pressable>
          <Text
            accessibilityLabel={`${lastQty.current} in bag`}
            style={{
              width: 40,
              textAlign: "center",
              fontFamily: F.s,
              fontSize: 18,
              color: C.ink,
            }}
          >
            {lastQty.current}
          </Text>
        </Animated.View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={open ? "Add one more to bag" : "Add to bag"}
          onPress={onPress}
          style={(s) => [
            {
              width: ADD_W,
              height: 55,
              alignItems: "center",
              justifyContent: "center",
            },
            press(s),
          ]}
        >
          <Icon d={P.plus} size={24} stroke={1.6} />
        </Pressable>
      </View>
    </Animated.View>
  );
};
