import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Header, Icon, P } from "../src/components/ui";
import { EXTRAS, getProduct, SIZES } from "../src/data";
import { useStore, type Line } from "../src/store";
import { C, F, gbp, shadow } from "../src/theme";

const Step = ({
  d,
  label,
  onPress,
  disabled,
}: {
  d: string;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    disabled={disabled}
    onPress={onPress}
    style={{
      width: 30,
      height: 30,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: C.line,
      alignItems: "center",
      justifyContent: "center",
      opacity: disabled ? 0.4 : 1,
    }}
  >
    <Icon d={d} size={16} />
  </Pressable>
);

const describe = (l: Line) =>
  [
    SIZES.find((s) => s.id === l.size)?.label,
    l.temp && (l.temp === "hot" ? "Hot" : "Iced"),
    ...l.extras.map((e) => EXTRAS.find((x) => x.id === e)?.label),
  ]
    .filter(Boolean)
    .join(" · ");

export default function Bag() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { lines, subtotal, unitPrice, setQty, remove, placeOrder } = useStore();
  const [ordered, setOrdered] = useState(false);

  if (ordered) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: C.yellow,
          alignItems: "center",
          justifyContent: "center",
          padding: 32,
          gap: 10,
        }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: C.ink,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon d={P.check} size={32} color="#fff" stroke={2.2} />
        </View>
        <Text
          accessibilityRole="header"
          style={{ fontFamily: F.b, fontSize: 28, color: C.ink }}
        >
          Order placed
        </Text>
        <Text
          style={{ fontFamily: F.m, fontSize: 16, color: "#fff", textAlign: "center" }}
        >
          Every bit of it is worth the sip anyday..
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace("/menu")}
          style={{
            marginTop: 18,
            alignSelf: "stretch",
            height: 55,
            borderRadius: 28,
            backgroundColor: "#fff",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontFamily: F.m, fontSize: 16, color: C.ink }}>
            Back to menu
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header
        bag={false}
        center={
          <Text
            accessibilityRole="header"
            style={{ fontFamily: F.s, fontSize: 18, color: C.ink }}
          >
            My Bag
          </Text>
        }
      />
      {lines.length === 0 ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: 32,
          }}
        >
          <Text style={{ fontFamily: F.b, fontSize: 22, color: C.ink }}>
            Your bag is empty
          </Text>
          <Text
            style={{ fontFamily: F.r, fontSize: 14, color: C.mute, textAlign: "center" }}
          >
            Tap the + on anything you fancy and it will show up here.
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
            <Text style={{ fontFamily: F.m, fontSize: 16, color: C.ink }}>
              Browse the menu
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 24, gap: 14 }}
          >
            {lines.map((l) => {
              const p = getProduct(l.id)!;
              return (
                <View
                  key={l.key}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 14,
                    padding: 12,
                    borderRadius: 20,
                    backgroundColor: "#fff",
                    ...shadow,
                    shadowOpacity: 0.08,
                  }}
                >
                  <Image
                    source={p.image}
                    contentFit="contain"
                    style={{ width: 70, height: 84 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text
                      numberOfLines={1}
                      style={{ fontFamily: F.s, fontSize: 16, color: C.ink }}
                    >{`${p.title} ${p.subtitle}`}</Text>
                    <Text
                      numberOfLines={2}
                      style={{
                        fontFamily: F.r,
                        fontSize: 12,
                        color: C.mute,
                        marginTop: 2,
                      }}
                    >
                      {describe(l)}
                    </Text>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginTop: 8,
                      }}
                    >
                      <View
                        style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
                      >
                        <Step
                          d={P.minus}
                          label="Decrease quantity"
                          disabled={l.qty <= 1}
                          onPress={() => setQty(l.key, l.qty - 1)}
                        />
                        <Text
                          style={{
                            fontFamily: F.m,
                            fontSize: 15,
                            minWidth: 14,
                            textAlign: "center",
                          }}
                        >
                          {l.qty}
                        </Text>
                        <Step
                          d={P.plus}
                          label="Increase quantity"
                          onPress={() => setQty(l.key, l.qty + 1)}
                        />
                      </View>
                      <Text style={{ fontFamily: F.s, fontSize: 15, color: C.ink }}>
                        {gbp(unitPrice(l) * l.qty)}
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${p.title}`}
                    hitSlop={8}
                    onPress={() => remove(l.key)}
                    style={{ alignSelf: "flex-start", padding: 4 }}
                  >
                    <Icon d={P.close} size={16} />
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>
          <View
            style={{ padding: 24, paddingBottom: Math.max(bottom, 16) + 10, gap: 14 }}
          >
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ fontFamily: F.b, fontSize: 20, color: C.ink }}>Total</Text>
              <Text style={{ fontFamily: F.b, fontSize: 20, color: C.ink }}>
                {gbp(subtotal)}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (placeOrder()) setOrdered(true);
              }}
              style={{
                height: 55,
                borderRadius: 28,
                backgroundColor: C.yellow,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontFamily: F.m, fontSize: 16, color: C.ink }}>
                Checkout
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}
// trigger github action deploy
