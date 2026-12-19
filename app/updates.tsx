import bell from "@iconify-icons/lucide/bell";
import packageCheck from "@iconify-icons/lucide/package-check";
import sparkles from "@iconify-icons/lucide/sparkles";
import tag from "@iconify-icons/lucide/tag";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomNav, NAV_HEIGHT } from "../src/components/BottomNav";
import { EmptyState } from "../src/components/EmptyState";
import { IconifyIcon } from "../src/components/IconifyIcon";
import { Rise } from "../src/components/Rise";
import { Header } from "../src/components/ui";
import { relTime } from "../src/format";
import { useNotes, type NoteKind } from "../src/notifications";
import { useStore } from "../src/store";
import { C, F, shadow } from "../src/theme";

const LOOK: Record<NoteKind, { icon: typeof bell; bg: string; fg: string }> = {
  offer: { icon: tag, bg: C.yellow, fg: C.ink },
  order: { icon: packageCheck, bg: C.ink, fg: "#fff" },
  info: { icon: sparkles, bg: C.pill, fg: C.ink },
};

export default function Updates() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { readIds, markRead } = useStore();
  const { notes, unread, now } = useNotes();

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Updates" />
      {notes.length === 0 ? (
        <EmptyState
          icon={bell}
          title="All quiet"
          text="Offers and order updates will appear here."
          action="Browse the menu"
          onAction={() => router.replace("/categories")}
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: 6,
            paddingBottom: NAV_HEIGHT + Math.max(bottom, 10) + 24,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: 24,
              height: 36,
              marginBottom: 12,
            }}
          >
            <Text style={{ fontFamily: F.r, fontSize: 14, color: C.mute }}>
              {unread > 0 ? `${unread} new` : "You are all caught up"}
            </Text>
            {unread > 0 && (
              <Pressable
                accessibilityRole="button"
                hitSlop={10}
                onPress={() => markRead(notes.map((n) => n.id))}
              >
                <Text style={{ fontFamily: F.m, fontSize: 14, color: C.ink }}>
                  Mark all as read
                </Text>
              </Pressable>
            )}
          </View>

          <View style={{ paddingHorizontal: 24, gap: 14 }}>
            {notes.map((n, i) => {
              const look = LOOK[n.kind];
              const isNew = !readIds.includes(n.id);
              return (
                <Rise key={n.id} index={i}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${n.title}. ${n.body}${isNew ? " Unread." : ""}`}
                    onPress={() => {
                      markRead([n.id]);
                      if (n.to) router.push(n.to as "/orders");
                    }}
                    style={({ pressed }) => ({
                      flexDirection: "row",
                      gap: 14,
                      padding: 16,
                      borderRadius: 22,
                      backgroundColor: "#fff",
                      transform: [{ scale: pressed ? 0.985 : 1 }],
                      ...shadow,
                      shadowOpacity: 0.08,
                      shadowRadius: 18,
                    })}
                  >
                    <View
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 22,
                        backgroundColor: look.bg,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <IconifyIcon
                        icon={look.icon}
                        size={22}
                        stroke={1.6}
                        color={look.fg}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontFamily: isNew ? F.s : F.m,
                          fontSize: 16,
                          color: C.ink,
                        }}
                      >
                        {n.title}
                      </Text>
                      <Text
                        style={{
                          fontFamily: F.r,
                          fontSize: 14,
                          color: C.mute,
                          marginTop: 2,
                        }}
                      >
                        {n.body}
                      </Text>
                      <Text
                        style={{
                          fontFamily: F.r,
                          fontSize: 12,
                          color: C.mute,
                          marginTop: 8,
                        }}
                      >
                        {n.label ?? relTime(n.at, now)}
                      </Text>
                    </View>
                    {isNew && (
                      <View
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 5,
                          backgroundColor: C.yellow,
                          marginTop: 6,
                        }}
                      />
                    )}
                  </Pressable>
                </Rise>
              );
            })}
          </View>
        </ScrollView>
      )}
      <BottomNav active="update" />
    </View>
  );
}
