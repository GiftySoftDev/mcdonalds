import alignRight from "@iconify-icons/lucide/align-right";
import bell from "@iconify-icons/lucide/bell";
import coffee from "@iconify-icons/lucide/coffee";
import heart from "@iconify-icons/lucide/heart";
import house from "@iconify-icons/lucide/house";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNotes } from "../notifications";
import { C, F } from "../theme";
import { IconifyIcon } from "./IconifyIcon";

export type TabId = "home" | "orders" | "saved" | "update" | "menu";

const TABS: { id: TabId; label: string; icon: typeof house; href: string }[] = [
  { id: "home", label: "Home", icon: house, href: "/home" },
  { id: "orders", label: "Orders", icon: coffee, href: "/orders" },
  { id: "saved", label: "Saved", icon: heart, href: "/saved" },
  { id: "update", label: "Update", icon: bell, href: "/updates" },
  { id: "menu", label: "Menu", icon: alignRight, href: "/categories" },
];

/** Height of the bar above the home-indicator inset; screens add the inset on top */
export const NAV_HEIGHT = 70;

/** Bottom tab bar. Icons come from Iconify (Lucide set). The Update tab shows how many updates are unread. */
export const BottomNav = ({ active }: { active: TabId }) => {
  const { bottom } = useSafeAreaInsets();
  const router = useRouter();
  const { unread } = useNotes();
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
            accessibilityLabel={
              t.id === "update" && unread > 0 ? `${t.label}, ${unread} unread` : t.label
            }
            accessibilityState={{ selected: on }}
            onPress={() => !on && router.replace(t.href as "/home")}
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
            <View>
              <IconifyIcon icon={t.icon} size={24} stroke={1.5} />
              {t.id === "update" && unread > 0 && (
                <View
                  style={{
                    position: "absolute",
                    top: -4,
                    right: -7,
                    minWidth: 15,
                    height: 15,
                    borderRadius: 8,
                    paddingHorizontal: 3,
                    backgroundColor: C.yellow,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontFamily: F.s, fontSize: 9, color: C.ink }}>
                    {unread}
                  </Text>
                </View>
              )}
            </View>
            <Text style={{ marginTop: 3, fontFamily: F.r, fontSize: 12, color: C.ink }}>
              {t.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};
