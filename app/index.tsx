import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { images } from "../src/data";
import { C, F } from "../src/theme";

/** Welcome screen. Both buttons open Home. */
export default function Welcome() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const goHome = () => router.replace("/home");

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: C.yellow,
        justifyContent: "flex-end",
        paddingBottom: Math.max(bottom, 16) + 44,
      }}
    >
      <Image
        source={images.splash}
        contentFit="contain"
        priority="high"
        style={{ width: "100%", aspectRatio: 430 / 360, marginBottom: 40 }}
      />
      <Text
        accessibilityRole="header"
        style={{
          paddingHorizontal: 24,
          fontFamily: F.s,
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

      <Pressable
        accessibilityRole="button"
        onPress={goHome}
        style={({ pressed }) => ({
          marginTop: 36,
          marginHorizontal: 24,
          height: 60,
          borderRadius: 14,
          backgroundColor: "#fff",
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <Text style={{ fontFamily: F.r, fontSize: 16, color: C.ink }}>
          Register or Log in
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={goHome}
        style={({ pressed }) => ({
          marginTop: 12,
          height: 48,
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? 0.6 : 1,
        })}
      >
        <Text style={{ fontFamily: F.r, fontSize: 16, color: C.ink }}>
          Continue as Guest
        </Text>
      </Pressable>
    </View>
  );
}
