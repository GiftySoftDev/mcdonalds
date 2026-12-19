import heart from "@iconify-icons/lucide/heart";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomNav, NAV_HEIGHT } from "../src/components/BottomNav";
import { EmptyState } from "../src/components/EmptyState";
import { IconifyIcon } from "../src/components/IconifyIcon";
import { Rise } from "../src/components/Rise";
import { GroundShadow, Header, Icon, P } from "../src/components/ui";
import { getProduct, type Product } from "../src/data";
import { fitVisible } from "../src/imageFit";
import { useStore } from "../src/store";
import { C, F, gbp, shadow } from "../src/theme";

const CARD_H = 130;
const IMG_W = 112;
const IMG_H = 170;

export default function Saved() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { saved, toggleSaved, add, lines } = useStore();
  const products = saved.map((id) => getProduct(id)).filter((p): p is Product => !!p);

  // the same choice the "+" on the menu adds: medium, and iced for drinks
  const quick = (p: Product) => ({
    id: p.id,
    size: "medium" as const,
    temp: p.category === "drinks" ? ("iced" as const) : undefined,
    extras: [],
  });
  const inBag = (p: Product) =>
    lines.filter((l) => l.id === p.id).reduce((n, l) => n + l.qty, 0);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Saved" />
      {products.length === 0 ? (
        <EmptyState
          icon={heart}
          title="Nothing saved yet"
          text="Tap the heart on a product and it will wait for you here."
          action="Browse the menu"
          onAction={() => router.replace("/categories")}
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: 70,
            paddingBottom: NAV_HEIGHT + Math.max(bottom, 10) + 24,
          }}
        >
          {products.map((p, i) => {
            const n = inBag(p);
            return (
              <Rise
                key={p.id}
                index={i}
                style={{ marginHorizontal: 19, marginBottom: 56 }}
              >
                <View
                  style={{
                    height: CARD_H,
                    borderRadius: 28,
                    backgroundColor: "#fff",
                    ...shadow,
                    shadowOpacity: 0.08,
                    shadowRadius: 20,
                  }}
                >
                  {/* sits under everything else, so the heart and + are separate buttons, not nested */}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${p.title} ${p.subtitle}, ${gbp(p.price)}`}
                    onPress={() => router.push(`/product/${p.id}`)}
                    style={{ ...StyleSheet.absoluteFill, borderRadius: 28 }}
                  />
                  <View
                    pointerEvents="none"
                    style={{
                      position: "absolute",
                      left: 4,
                      bottom: 2,
                      width: 128,
                      height: 28,
                    }}
                  >
                    <GroundShadow width={128} height={28} opacity={0.3} />
                  </View>
                  <View
                    pointerEvents="none"
                    style={{
                      position: "absolute",
                      left: 10,
                      bottom: 8,
                      width: IMG_W,
                      height: IMG_H,
                    }}
                  >
                    <Image
                      source={p.image}
                      contentFit="fill"
                      style={fitVisible(p.meta, IMG_W, IMG_H)}
                    />
                  </View>
                  <View
                    pointerEvents="none"
                    style={{ position: "absolute", left: 140, top: 26, right: 60 }}
                  >
                    <Text
                      numberOfLines={1}
                      accessibilityRole="header"
                      style={{
                        fontFamily: F.s,
                        fontSize: 20,
                        lineHeight: 26,
                        color: C.ink,
                      }}
                    >
                      {p.title}
                    </Text>
                    <Text
                      style={{
                        fontFamily: F.r,
                        fontSize: 14,
                        lineHeight: 20,
                        color: C.mute,
                      }}
                    >
                      {p.subtitle}
                    </Text>
                    <Text
                      style={{
                        fontFamily: F.b,
                        fontSize: 17,
                        marginTop: 10,
                        color: C.ink,
                      }}
                    >
                      {gbp(p.price)}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${p.title} from saved`}
                    hitSlop={10}
                    onPress={() => toggleSaved(p.id)}
                    style={{ position: "absolute", top: 16, right: 18 }}
                  >
                    <IconifyIcon icon={heart} size={24} stroke={1.5} fill={C.yellow} />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Add ${p.title} ${p.subtitle} to bag`}
                    onPress={() => add(quick(p))}
                    style={({ pressed }) => ({
                      position: "absolute",
                      right: 16,
                      bottom: 16,
                      minWidth: 40,
                      height: 40,
                      paddingHorizontal: n > 0 ? 12 : 0,
                      borderRadius: 20,
                      flexDirection: "row",
                      gap: 4,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: C.yellow,
                      transform: [{ scale: pressed ? 0.92 : 1 }],
                    })}
                  >
                    {n > 0 && (
                      <Text style={{ fontFamily: F.s, fontSize: 14, color: C.ink }}>
                        {n}
                      </Text>
                    )}
                    <Icon d={P.plus} size={20} stroke={1.8} />
                  </Pressable>
                </View>
              </Rise>
            );
          })}
        </ScrollView>
      )}
      <BottomNav active="saved" />
    </View>
  );
}
