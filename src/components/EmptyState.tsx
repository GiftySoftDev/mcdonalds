import { Pressable, Text, View } from "react-native";
import { IconifyIcon, type IconifyData } from "./IconifyIcon";
import { C, F } from "../theme";

/** Centred message for a screen with nothing in it yet, with one button to get going */
export const EmptyState = ({
  icon,
  title,
  text,
  action,
  onAction,
}: {
  icon: IconifyData;
  title: string;
  text: string;
  action: string;
  onAction: () => void;
}) => (
  <View
    style={{
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 32,
      gap: 8,
    }}
  >
    <View
      style={{
        width: 84,
        height: 84,
        borderRadius: 42,
        backgroundColor: C.pill,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 10,
      }}
    >
      <IconifyIcon icon={icon} size={36} stroke={1.4} />
    </View>
    <Text
      accessibilityRole="header"
      style={{ fontFamily: F.b, fontSize: 22, color: C.ink }}
    >
      {title}
    </Text>
    <Text style={{ fontFamily: F.r, fontSize: 14, color: C.mute, textAlign: "center" }}>
      {text}
    </Text>
    <Pressable
      accessibilityRole="button"
      onPress={onAction}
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
      <Text style={{ fontFamily: F.m, fontSize: 16, color: C.ink }}>{action}</Text>
    </Pressable>
  </View>
);
