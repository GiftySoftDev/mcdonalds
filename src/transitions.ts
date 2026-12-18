import type { StackNavigationOptions } from "expo-router/js-stack";
import { Easing } from "react-native";
import { C } from "./theme";

export const DISSOLVE_MS = 300;

const spec = {
  animation: "timing",
  config: { duration: DISSOLVE_MS, easing: Easing.out(Easing.cubic) },
} as const;

export const dissolve: StackNavigationOptions = {
  headerShown: false,
  animation: "fade",
  gestureEnabled: false,
  cardStyle: {
    backgroundColor: C.bg,
    flex: 1,
    minHeight: 0,
    overflow: "hidden",
  },
  transitionSpec: { open: spec, close: spec },
  cardStyleInterpolator: ({ current }) => ({
    cardStyle: { opacity: current.progress },
  }),
};
