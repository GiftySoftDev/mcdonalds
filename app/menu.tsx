import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AnimatedProductTitle } from "../src/components/AnimatedTitle";
import { useFlyToBag } from "../src/components/FlyToBag";
import { ProductStack, type FrontRect } from "../src/components/ProductStack";
import { AddButton, Header } from "../src/components/ui";
import { byCategory, CATEGORIES, type CategoryId } from "../src/data";
import { lineKey, useStore } from "../src/store";
import { C, F } from "../src/theme";

/** Small pill in the empty middle of the header, styled like the Hot/Iced toggle */
const CategoryPills = ({
  value,
  onChange,
}: {
  value: CategoryId;
  onChange: (c: CategoryId) => void;
}) => (
  <View
    accessibilityRole="tablist"
    style={{
      flexDirection: "row",
      backgroundColor: C.pill,
      borderRadius: 20,
      padding: 3,
    }}
  >
    {CATEGORIES.map((c) => (
      <Pressable
        key={c.id}
        accessibilityRole="tab"
        accessibilityState={{ selected: value === c.id }}
        onPress={() => onChange(c.id)}
        style={{
          paddingHorizontal: 16,
          paddingVertical: 7,
          borderRadius: 17,
          backgroundColor: value === c.id ? "#fff" : "transparent",
        }}
      >
        <Text
          style={{
            fontFamily: value === c.id ? F.s : F.r,
            fontSize: 14,
            color: C.ink,
          }}
        >
          {c.label}
        </Text>
      </Pressable>
    ))}
  </View>
);

export default function Menu() {
  const router = useRouter();
  // The Menu screen opens this one on a category and a starting product
  const params = useLocalSearchParams<{ category?: string; start?: string }>();
  const { add, lines, setQty, remove } = useStore();
  const { bottom } = useSafeAreaInsets();
  const { fly, layer } = useFlyToBag();
  const frontRect = useRef<FrontRect | null>(null);

  const firstCategory: CategoryId = params.category === "drinks" ? "drinks" : "burgers";
  const firstIndex = Math.max(
    0,
    byCategory(firstCategory).findIndex((p) => p.id === params.start),
  );
  const [category, setCategory] = useState<CategoryId>(firstCategory);
  const [startAt, setStartAt] = useState(firstIndex);
  const [index, setIndex] = useState(firstIndex);
  const [dir, setDir] = useState<1 | -1>(1); // 1 = moving to the next product, -1 = back to the previous
  const items = byCategory(category);
  const current = items[index] ?? items[0];

  const onIndexChange = useCallback((i: number, d: 1 | -1) => {
    setDir(d);
    setIndex(i);
  }, []);

  // what this "+" adds, and how many of it are already in the bag
  const line = {
    id: current.id,
    size: "medium" as const,
    temp: current.category === "drinks" ? ("iced" as const) : undefined,
    extras: [],
  };
  const key = lineKey(line);
  const qty = lines.find((l) => l.key === key)?.qty ?? 0;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header
        fallback="/categories"
        center={
          <CategoryPills
            value={category}
            onChange={(c) => {
              setCategory(c);
              setStartAt(0);
              setIndex(0);
              setDir(1);
            }}
          />
        }
      />
      <AnimatedProductTitle product={current} direction={dir} />
      {/* key resets the stack to the first item when the category changes */}
      <ProductStack
        key={category}
        items={items}
        initialIndex={startAt}
        onIndexChange={onIndexChange}
        onFrontRect={(r) => (frontRect.current = r)}
        onOpen={(p) => router.push(`/product/${p.id}`)}
      />
      <AddButton
        style={{
          position: "absolute",
          right: 30,
          bottom: Math.max(bottom, 16) + 10,
        }}
        qty={qty}
        onPress={() => {
          add(line);
          const r = frontRect.current;
          if (r)
            fly({
              image: current.image,
              meta: current.meta,
              ...r,
              fromScale: 1,
            });
        }}
        onMinus={() => {
          if (qty > 1) setQty(key, qty - 1);
          else remove(key);
          const r = frontRect.current;
          if (r)
            fly({
              image: current.image,
              meta: current.meta,
              ...r,
              fromScale: 1,
              reverse: true,
            });
        }}
      />
      {layer}
    </View>
  );
}
