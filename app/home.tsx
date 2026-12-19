import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomNav, NAV_HEIGHT } from "../src/components/BottomNav";
import { Rise } from "../src/components/Rise";
import { BurgerIcon, CupIcon, Header } from "../src/components/ui";
import { byCategory, getProduct, MENU_CARDS } from "../src/data";
import { fitVisible } from "../src/imageFit";
import { useStore } from "../src/store";
import { C, F, gbp, shadow } from "../src/theme";

const POPULAR = [
  "chicken-burger",
  "salted-caramel-milkshake",
  "cheese-burger",
  "caramel-machiato",
  "meaty-burger",
  "classic-coffee",
];

const hero = MENU_CARDS.find((c) => c.id === "chicken-burger")!;

const Section = ({ title }: { title: string }) => (
  <Text
    accessibilityRole="header"
    style={{
      fontFamily: F.b,
      fontSize: 20,
      color: C.ink,
      paddingHorizontal: 24,
      marginBottom: 14,
    }}
  >
    {title}
  </Text>
);

export default function Home() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { orders, reorder } = useStore();
  const last = orders[0];
  const popular = POPULAR.map((id) => getProduct(id)!).filter(Boolean);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Home" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 8,
          paddingBottom: NAV_HEIGHT + Math.max(bottom, 10) + 24,
        }}
      >
        <Rise index={0}>
          <Text
            style={{
              fontFamily: F.r,
              fontSize: 16,
              color: C.mute,
              paddingHorizontal: 24,
              marginBottom: 46,
            }}
          >
            What are you in the mood for?
          </Text>
        </Rise>

        <Rise index={1} style={{ marginHorizontal: 19, marginBottom: 34 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Enjoy your craving. Order now."
            onPress={() => router.push("/categories")}
            style={({ pressed }) => ({
              height: 180,
              borderRadius: 28,
              backgroundColor: C.yellow,
              padding: 22,
              justifyContent: "center",
              transform: [{ scale: pressed ? 0.985 : 1 }],
            })}
          >
            <View style={{ width: 190 }}>
              <Text
                style={{
                  fontFamily: F.s,
                  fontSize: 24,
                  lineHeight: 29,
                  color: C.ink,
                }}
              >
                Enjoy your craving
              </Text>
              <Text
                style={{
                  fontFamily: F.m,
                  fontSize: 14,
                  color: "#fff",
                  marginTop: 6,
                }}
              >
                Every bit of it is worth the sip anyday..
              </Text>
              <View
                style={{
                  alignSelf: "flex-start",
                  marginTop: 14,
                  paddingHorizontal: 20,
                  height: 38,
                  borderRadius: 19,
                  backgroundColor: "#fff",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontFamily: F.m, fontSize: 14, color: C.ink }}>
                  Order now
                </Text>
              </View>
            </View>
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                right: 6,
                top: -40,
                width: 150,
                height: 170,
                transform: [{ scale: 1.2 }],
              }}
            >
              <Image
                source={hero.image}
                contentFit="fill"
                style={fitVisible(hero.meta, 150, 170)}
              />
            </View>
          </Pressable>
        </Rise>

        <Rise index={2} style={{ marginBottom: 32 }}>
          <Section title="Browse" />
          <View style={{ flexDirection: "row", gap: 14, paddingHorizontal: 24 }}>
            {(
              [
                {
                  id: "burgers",
                  label: "Burgers",
                  icon: <BurgerIcon size={28} />,
                },
                { id: "drinks", label: "Drinks", icon: <CupIcon size={28} /> },
              ] as const
            ).map((c) => (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityLabel={c.label}
                onPress={() => router.push(`/menu?category=${c.id}`)}
                style={({ pressed }) => ({
                  flex: 1,
                  height: 96,
                  borderRadius: 24,
                  backgroundColor: "#fff",
                  padding: 16,
                  justifyContent: "space-between",
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                  ...shadow,
                  shadowOpacity: 0.08,
                  shadowRadius: 18,
                })}
              >
                {c.icon}
                <View>
                  <Text
                    style={{
                      fontFamily: F.s,
                      fontSize: 17,
                      color: C.ink,
                    }}
                  >
                    {c.label}
                  </Text>
                  <Text style={{ fontFamily: F.r, fontSize: 12, color: C.mute }}>
                    {byCategory(c.id).length} items
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </Rise>

        <Rise index={3} style={{ marginBottom: 32 }}>
          <Section title="Popular now" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 24,
              paddingBottom: 24,
              gap: 14,
            }}
            style={{ marginBottom: -24 }}
          >
            {popular.map((p) => (
              <Pressable
                key={p.id}
                accessibilityRole="button"
                accessibilityLabel={`${p.title} ${p.subtitle}, ${gbp(p.price)}`}
                onPress={() => router.push(`/product/${p.id}`)}
                style={({ pressed }) => ({
                  width: 150,
                  borderRadius: 24,
                  backgroundColor: "#fff",
                  padding: 12,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                  ...shadow,
                  shadowOpacity: 0.08,
                  shadowRadius: 18,
                })}
              >
                <View style={{ width: 126, height: 138, marginBottom: 8 }}>
                  <Image
                    source={p.image}
                    contentFit="fill"
                    style={fitVisible(p.meta, 126, 138)}
                  />
                </View>
                <Text
                  numberOfLines={1}
                  style={{ fontFamily: F.s, fontSize: 15, color: C.ink }}
                >
                  {p.title}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                  }}
                >
                  <Text style={{ fontFamily: F.r, fontSize: 12, color: C.mute }}>
                    {p.subtitle}
                  </Text>
                  <Text style={{ fontFamily: F.b, fontSize: 14, color: C.ink }}>
                    {gbp(p.price)}
                  </Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </Rise>

        {last && (
          <Rise index={4}>
            <Section title="Order again" />
            <View
              style={{
                marginHorizontal: 24,
                borderRadius: 24,
                backgroundColor: "#fff",
                padding: 16,
                gap: 12,
                ...shadow,
                shadowOpacity: 0.08,
                shadowRadius: 18,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontFamily: F.s, fontSize: 16, color: C.ink }}>
                  Order #{last.number}
                </Text>
                <Text style={{ fontFamily: F.s, fontSize: 16, color: C.ink }}>
                  {gbp(last.total)}
                </Text>
              </View>
              <Text
                numberOfLines={2}
                style={{ fontFamily: F.r, fontSize: 13, color: C.mute }}
              >
                {last.lines
                  .map((l) => {
                    const p = getProduct(l.id);
                    return p ? `${l.qty} × ${p.title} ${p.subtitle}` : null;
                  })
                  .filter(Boolean)
                  .join(", ")}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  reorder(last);
                  router.push("/cart");
                }}
                style={{
                  height: 46,
                  borderRadius: 23,
                  backgroundColor: C.yellow,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontFamily: F.m, fontSize: 15, color: C.ink }}>
                  Reorder
                </Text>
              </Pressable>
            </View>
          </Rise>
        )}
      </ScrollView>
      <BottomNav active="home" />
    </View>
  );
}
