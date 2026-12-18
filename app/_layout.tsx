import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { Stack } from "expo-router/js-stack";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PhoneFrame } from "../src/components/PhoneFrame";
import { preloadAssets } from "../src/preload";
import { StoreProvider } from "../src/store";
import { dissolve } from "../src/transitions";

export default function RootLayout() {
  const [loaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [imagesReady, setImagesReady] = useState(false);
  useEffect(() => {
    // Never block the app on a failed download; the images just load normally
    preloadAssets()
      .catch(() => {})
      .finally(() => setImagesReady(true));
  }, []);
  if (!loaded || !imagesReady) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        <PhoneFrame>
          <Stack screenOptions={dissolve} />
        </PhoneFrame>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
