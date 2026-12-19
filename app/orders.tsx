import receipt from "@iconify-icons/lucide/receipt";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomNav, NAV_HEIGHT } from "../src/components/BottomNav";
import { EmptyState } from "../src/components/EmptyState";
import { Rise } from "../src/components/Rise";
import { Header } from "../src/components/ui";
import { getProduct } from "../src/data";
import { dateTime, describeLine } from "../src/format";
import { orderStatus, useNow, type OrderStatus } from "../src/notifications";
import { useStore } from "../src/store";
import { C, F, gbp, shadow } from "../src/theme";

const PILL: Record<OrderStatus, { bg: string; fg: string }> = {
  Preparing: { bg: C.yellow, fg: C.ink },
  "Ready to collect": { bg: C.ink, fg: "#fff" },
  Completed: { bg: C.pill, fg: C.mute },
};

export default function Orders() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { orders, reorder } = useStore();
  const now = useNow();

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Orders" />
      {orders.length === 0 ? (
        <EmptyState
          icon={receipt}
          title="No orders yet"
          text="When you check out, your orders will show up here so you can follow them and order again."
          action="Browse the menu"
          onAction={() => router.replace("/categories")}
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            padding: 24,
            paddingTop: 12,
            paddingBottom: NAV_HEIGHT + Math.max(bottom, 10) + 24,
            gap: 18,
          }}
        >
          {orders.map((o, i) => {
            const status = orderStatus(o, now);
            return (
              <Rise key={o.id} index={i}>
                <View
                  style={{
                    borderRadius: 24,
                    backgroundColor: "#fff",
                    padding: 18,
                    gap: 14,
                    ...shadow,
                    shadowOpacity: 0.08,
                    shadowRadius: 18,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <View>
                      <Text style={{ fontFamily: F.b, fontSize: 18, color: C.ink }}>
                        Order #{o.number}
                      </Text>
                      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.mute }}>
                        {dateTime(o.at)}
                      </Text>
                    </View>
                    <View
                      style={{
                        paddingHorizontal: 12,
                        height: 28,
                        borderRadius: 14,
                        backgroundColor: PILL[status].bg,
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{ fontFamily: F.m, fontSize: 12, color: PILL[status].fg }}
                      >
                        {status}
                      </Text>
                    </View>
                  </View>

                  <View style={{ gap: 10 }}>
                    {o.lines.map((l, k) => {
                      const p = getProduct(l.id);
                      if (!p) return null;
                      return (
                        <View
                          key={k}
                          style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            gap: 12,
                          }}
                        >
                          <View style={{ flex: 1 }}>
                            <Text style={{ fontFamily: F.m, fontSize: 15, color: C.ink }}>
                              {l.qty} × {p.title} {p.subtitle}
                            </Text>
                            <Text
                              style={{ fontFamily: F.r, fontSize: 12, color: C.mute }}
                            >
                              {describeLine(l)}
                            </Text>
                          </View>
                          <Text style={{ fontFamily: F.m, fontSize: 15, color: C.ink }}>
                            {gbp(l.unit * l.qty)}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  <View
                    style={{
                      height: 1,
                      backgroundColor: C.pill,
                    }}
                  />
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <View>
                      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.mute }}>
                        Total
                      </Text>
                      <Text style={{ fontFamily: F.b, fontSize: 18, color: C.ink }}>
                        {gbp(o.total)}
                      </Text>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Order #${o.number} again`}
                      onPress={() => {
                        reorder(o);
                        router.push("/cart");
                      }}
                      style={({ pressed }) => ({
                        paddingHorizontal: 26,
                        height: 44,
                        borderRadius: 22,
                        backgroundColor: C.yellow,
                        alignItems: "center",
                        justifyContent: "center",
                        transform: [{ scale: pressed ? 0.96 : 1 }],
                      })}
                    >
                      <Text style={{ fontFamily: F.m, fontSize: 15, color: C.ink }}>
                        Reorder
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </Rise>
            );
          })}
        </ScrollView>
      )}
      <BottomNav active="orders" />
    </View>
  );
}
