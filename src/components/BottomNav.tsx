import alignRight from "@iconify-icons/lucide/align-right";
import bell from "@iconify-icons/lucide/bell";
import coffee from "@iconify-icons/lucide/coffee";
import heart from "@iconify-icons/lucide/heart";
import house from "@iconify-icons/lucide/house";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C, F } from "../theme";
import { IconifyIcon } from "./IconifyIcon";

export type TabId = "home" | "orders" | "saved" | "update" | "menu";

const TABS: { id: TabId; label: string; icon: typeof house }[] = [
  { id: "home", label: "Home", icon: house },
  { id: "orders", label: "Orders", icon: coffee },
  { id: "saved", label: "Saved", icon: heart },
  { id: "update", label: "Update", icon: bell },
  { id: "menu", label: "Menu", icon: alignRight },
];

/** Height of the bar above the home-indicator inset; the screen adds the inset on top */
export const NAV_HEIGHT = 70;

/**
 * Bottom tab bar from the menu design. Icons come from Iconify (Lucide set).
 * Only the Menu tab has a screen so far, so the other tabs are inert until those screens exist.
 */
export const BottomNav = ({
  active,
  onSelect,
}: {
  active: TabId;
  onSelect?: (id: TabId) => void;
}) => {
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: NAV_HEIGHT + Math.max(bottom, 10),
        flexDirection: "row",
        backgroundColor: "rgba(255,255,255,0.93)",
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        shadowColor: "#000",
        shadowOpacity: 0.07,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: -4 },
        elevation: 12,
        zIndex: 10,
      }}
    >
      {TABS.map((t) => {
        const on = t.id === active;
        return (
          <Pressable
            key={t.id}
            accessibilityRole="tab"
            accessibilityLabel={t.label}
            accessibilityState={{ selected: on }}
            onPress={() => onSelect?.(t.id)}
            style={{ flex: 1, alignItems: "center", paddingTop: 24 }}
          >
            {on && (
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  width: 57,
                  height: 3,
                  borderBottomLeftRadius: 3,
                  borderBottomRightRadius: 3,
                  backgroundColor: C.yellow,
                }}
              />
            )}
            <IconifyIcon icon={t.icon} size={24} stroke={1.5} />
            <Text
              style={{
                marginTop: 3,
                fontFamily: F.r,
                fontSize: 12,
                color: C.ink,
              }}
            >
              {t.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};
