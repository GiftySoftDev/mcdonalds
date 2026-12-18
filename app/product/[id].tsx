import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fitVisible } from "../../src/imageFit";
import { useFlyToBag } from "../../src/components/FlyToBag";
import { useViewport } from "../../src/components/PhoneFrame";
import {
  AddButton,
  BurgerIcon,
  CupIcon,
  GroundShadow,
  Header,
  Icon,
  P,
  ProductTitle,
} from "../../src/components/ui";
import {
  byCategory,
  EXTRAS,
  getProduct,
  images,
  SIZES,
  type SizeId,
} from "../../src/data";
import { lineKey, useStore } from "../../src/store";
import { C, F, gbp, shadow } from "../../src/theme";
import NotFound from "../+not-found";

const ICON_SIZE: Record<SizeId, number> = { small: 12, medium: 17, large: 22 };

const SizeButton = ({
  label,
  selected,
  onPress,
  children,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected }}
    onPress={onPress}
    style={{ width: 64, alignItems: "center" }}
  >
    <View
      style={{
        width: 42,
        height: 42,
        borderRadius: 21,
        borderWidth: 1,
        borderColor: selected ? C.yellow : C.line,
        backgroundColor: selected ? C.yellow : "transparent",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {children}
    </View>
    <Text style={{ marginTop: 8, fontFamily: F.r, fontSize: 13, color: C.ink }}>
      {label}
    </Text>
  </Pressable>
);

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = getProduct(id);
  const router = useRouter();
  const { add, lines, setQty, remove } = useStore();
  const { bottom } = useSafeAreaInsets();
  const { fly, layer } = useFlyToBag();
  const { width } = useViewport();
  const [size, setSize] = useState<SizeId>("medium");
  const [temp, setTemp] = useState<"hot" | "iced">("iced");
  const [extras, setExtras] = useState<string[]>([]);
  const [sheet, setSheet] = useState(false);
  const [areaH, setAreaH] = useState(0);
  const [area, setArea] = useState({ x: 0, y: 0, w: 0 }); // the picture area, inside `content`
  const [contentY, setContentY] = useState(0);
  const scale = useRef(new Animated.Value(1)).current;
  const target = SIZES.find((s) => s.id === size)!.scale;

  // A size change glides to the new size. No spring, so nothing bounces or overshoots;
  // going to Small shrinks the product smoothly, as if it moves further into the screen.
  useEffect(() => {
    Animated.timing(scale, {
      toValue: target,
      duration: 450,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [scale, target]);

  // Everything under the header eases up from the bottom when the page opens
  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 560,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: true,
    }).start();
  }, [enter]);

  if (!product) return <NotFound />;
  const drink = product.category === "drinks";
  const list = byCategory(product.category);
  const next =
    list[(list.findIndex((p) => p.id === product.id) + 1) % list.length];

  // Medium is 296 x 357 of visible pixels in the design; large (1.3x) must still fit the area
  const u = Math.min(width, 500) / 430;
  const baseH = Math.min(357 * u, (areaH - 40) / 1.3);
  const baseW = (baseH * 296) / 357;

  // this exact choice (size, temperature, extras) and how many of it are in the bag
  const line = { id: product.id, size, temp: drink ? temp : undefined, extras };
  const key = lineKey(line);
  const qty = lines.find((l) => l.key === key)?.qty ?? 0;

  const addToBag = () => {
    add(line);
    if (areaH > 0) {
      fly({
        image: product.image,
        meta: product.meta,
        cx: area.x + area.w / 2,
        cy: contentY + area.y + areaH / 2,
        w: baseW,
        h: baseH,
        fromScale: target,
      });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header />
      <Animated.View
        style={{
          flex: 1,
          opacity: enter.interpolate({
            inputRange: [0, 0.6, 1],
            outputRange: [0, 1, 1],
          }),
          transform: [
            {
              translateY: enter.interpolate({
                inputRange: [0, 1],
                outputRange: [90, 0],
              }),
            },
          ],
        }}
        onLayout={(e) => setContentY(e.nativeEvent.layout.y)}
      >
        <ProductTitle product={product} />

        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
          onLayout={(e) => {
            const { x, y, width, height } = e.nativeEvent.layout;
            setAreaH(height);
            setArea({ x, y, w: width });
          }}
        >
          {areaH > 0 && (
            <Animated.View
              style={{ width: baseW, height: baseH, transform: [{ scale }] }}
            >
              <View
                style={{
                  position: "absolute",
                  left: -baseW * 0.12,
                  bottom: -baseH * 0.07,
                  width: baseW * 1.24,
                  height: baseH * 0.17,
                }}
              >
                <GroundShadow
                  width={baseW * 1.24}
                  height={baseH * 0.17}
                  opacity={0.4}
                />
              </View>
              <Image
                source={product.image}
                contentFit="fill"
                priority="high"
                accessibilityLabel={`${product.title} ${product.subtitle}`}
                style={fitVisible(product.meta, baseW, baseH)}
              />
            </Animated.View>
          )}
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            paddingHorizontal: 30,
            marginBottom: 28,
          }}
        >
          {SIZES.map((s) => (
            <SizeButton
              key={s.id}
              label={s.label}
              selected={size === s.id}
              onPress={() => setSize(s.id)}
            >
              {drink ? (
                <CupIcon
                  size={ICON_SIZE[s.id]}
                  color={size === s.id ? "#fff" : C.ink}
                />
              ) : (
                <BurgerIcon
                  size={ICON_SIZE[s.id] + 6}
                  color={size === s.id ? "#fff" : C.ink}
                />
              )}
            </SizeButton>
          ))}
          {/* "More" shows the next item in this category */}
          <SizeButton
            label="More"
            onPress={() => router.replace(`/product/${next.id}`)}
          >
            <Icon d={P.arrow} size={20} />
          </SizeButton>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingLeft: 41,
            paddingRight: 30,
            paddingBottom: Math.max(bottom, 16) + 10,
          }}
        >
          {drink ? (
            <View
              accessibilityRole="radiogroup"
              style={{
                flexDirection: "row",
                flex: 1,
                maxWidth: 200,
                marginRight: 12,
                height: 55,
                borderRadius: 28,
                padding: 3,
                backgroundColor: C.pill,
              }}
            >
              {(["hot", "iced"] as const).map((t) => (
                <Pressable
                  key={t}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: temp === t }}
                  onPress={() => setTemp(t)}
                  style={{
                    flex: 1,
                    borderRadius: 25,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: temp === t ? "#fff" : "transparent",
                  }}
                >
                  <Text style={{ fontFamily: F.r, fontSize: 16, color: C.ink }}>
                    {t === "hot" ? "Hot" : "Iced"}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => setSheet(true)}
              style={{
                flex: 1,
                maxWidth: 255,
                marginRight: 12,
                height: 55,
                borderRadius: 28,
                backgroundColor: C.yellow,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontFamily: F.m, fontSize: 16, color: C.ink }}>
                {extras.length ? `Customize (${extras.length})` : "Customize"}
              </Text>
            </Pressable>
          )}
          <AddButton
            qty={qty}
            onPress={addToBag}
            onMinus={() => (qty > 1 ? setQty(key, qty - 1) : remove(key))}
          />
        </View>
      </Animated.View>

      {sheet && (
        <View
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            zIndex: 20,
            backgroundColor: "rgba(0,0,0,0.38)",
            justifyContent: "flex-end",
          }}
        >
          <Pressable
            accessibilityLabel="Close"
            style={{ flex: 1 }}
            onPress={() => setSheet(false)}
          />
          <View
            style={{
              backgroundColor: "#fff",
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: 24,
              paddingBottom: Math.max(bottom, 16) + 16,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 14,
                marginBottom: 8,
              }}
            >
              <Image
                source={images.exploded}
                contentFit="contain"
                style={{ width: 64, height: 70 }}
              />
              <Text
                accessibilityRole="header"
                style={{ fontFamily: F.b, fontSize: 24, color: C.ink }}
              >
                Customize
              </Text>
            </View>
            {EXTRAS.map((x) => (
              <View
                key={x.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 10,
                }}
              >
                <Text style={{ fontFamily: F.r, fontSize: 16, color: C.ink }}>
                  {x.label}
                  {x.price > 0 && (
                    <Text
                      style={{ color: C.mute }}
                    >{`  +${gbp(x.price)}`}</Text>
                  )}
                </Text>
                <Switch
                  value={extras.includes(x.id)}
                  onValueChange={(on) =>
                    setExtras((p) =>
                      on ? [...p, x.id] : p.filter((e) => e !== x.id),
                    )
                  }
                  trackColor={{ true: C.yellow, false: C.pill }}
                  thumbColor="#fff"
                />
              </View>
            ))}
            <Pressable
              accessibilityRole="button"
              onPress={() => setSheet(false)}
              style={{
                marginTop: 14,
                height: 55,
                borderRadius: 28,
                backgroundColor: C.yellow,
                alignItems: "center",
                justifyContent: "center",
                ...shadow,
                shadowOpacity: 0.08,
              }}
            >
              <Text style={{ fontFamily: F.m, fontSize: 16, color: C.ink }}>
                Done
              </Text>
            </Pressable>
          </View>
        </View>
      )}
      {layer}
    </View>
  );
}
