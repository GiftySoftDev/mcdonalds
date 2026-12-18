import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { C, F } from "../src/theme";

export default function NotFound() {
  const router = useRouter();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: C.bg,
        alignItems: "center",
        justifyContent: "center",
        padding: 32,
        gap: 8,
      }}
    >
      <Text
        accessibilityRole="header"
        style={{ fontFamily: F.b, fontSize: 24, color: C.ink, textAlign: "center" }}
      >
        We couldn’t find that
      </Text>
      <Text style={{ fontFamily: F.r, fontSize: 14, color: C.mute, textAlign: "center" }}>
        It may have been taken off the menu.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.replace("/menu")}
        style={{
          marginTop: 14,
          paddingHorizontal: 32,
          height: 50,
          borderRadius: 25,
          backgroundColor: C.yellow,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ fontFamily: F.m, fontSize: 16, color: C.ink }}>Back to menu</Text>
      </Pressable>
    </View>
  );
}
