import type { StackNavigationOptions } from "expo-router/js-stack";
import { Easing } from "react-native";
import { C } from "./theme";

/**
 * Every screen change is a short dissolve (about 300 ms, ease-out), with no sliding.
 * Going back plays the same fade in reverse.
 */
export const DISSOLVE_MS = 300;

const spec = {
  animation: "timing",
  config: { duration: DISSOLVE_MS, easing: Easing.out(Easing.cubic) },
} as const;

export const dissolve: StackNavigationOptions = {
  headerShown: false,
  animation: "fade",
  gestureEnabled: false,
  // On web, React Navigation switches to "page mode" whenever the stack fills the whole browser
  // window (every phone). Screens then grow to their full content height and expect the document
  // to scroll, but this app locks page scrolling, so the tab bar and the bottom of long screens
  // would fall below the visible area. A bounded card keeps every screen exactly as tall as the
  // screen and lets only its own ScrollView scroll.
  cardStyle: { backgroundColor: C.bg, flex: 1, minHeight: 0, overflow: "hidden" },
  transitionSpec: { open: spec, close: spec },
  cardStyleInterpolator: ({ current }) => ({
    cardStyle: { opacity: current.progress },
  }),
};
