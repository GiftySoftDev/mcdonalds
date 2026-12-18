import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { Pressable, Text } from "react-native";
import { images } from "../src/data";
import { C, F } from "../src/theme";

/** Splash: shows for a moment, then moves on to the Menu screen. Tap to skip. */
export const SPLASH_MS = 2400;

export default function Splash() {
  const router = useRouter();
  useEffect(() => {
    const id = setTimeout(() => router.replace("/categories"), SPLASH_MS);
    return () => clearTimeout(id);
  }, [router]);

  return (
    <Pressable
      accessibilityLabel="Enjoy your craving. Tap to continue."
      onPress={() => router.replace("/categories")}
      style={{
        flex: 1,
        backgroundColor: C.yellow,
        justifyContent: "center",
        paddingBottom: 24,
      }}
    >
      <Image
        source={images.splash}
        contentFit="contain"
        priority="high"
        style={{ width: "100%", aspectRatio: 430 / 360 }}
      />
      <Text
        accessibilityRole="header"
        style={{
          marginTop: 14,
          paddingHorizontal: 24,
          fontFamily: F.b,
          fontSize: 28,
          color: C.ink,
        }}
      >
        Enjoy your craving
      </Text>
      <Text
        style={{
          marginTop: 8,
          paddingHorizontal: 24,
          fontFamily: F.m,
          fontSize: 18,
          color: "#fff",
        }}
      >
        Every bit of it is worth the sip anyday..
      </Text>
    </Pressable>
  );
}
