import { Image } from "expo-image";
import circleArrowRight from "@iconify-icons/lucide/circle-arrow-right";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomNav, NAV_HEIGHT } from "../src/components/BottomNav";
import { IconifyIcon } from "../src/components/IconifyIcon";
import { GroundShadow, Header } from "../src/components/ui";
import { MENU_CARDS, type MenuCard as Card } from "../src/data";
import { fitVisible } from "../src/imageFit";
import { C, F, shadow } from "../src/theme";

const CARD_H = 143;
const CARD_GAP = 51;
const IMG_W = 130;

/** One card. It slides up from the bottom, `index` cards after the first one. */
const MenuCard = ({
  card,
  index,
  onPress,
}: {
  card: Card;
  index: number;
  onPress: () => void;
}) => {
  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 580,
      delay: 120 + index * 130,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: true,
    }).start();
  }, [enter, index]);

  return (
    <Animated.View
      style={{
        marginHorizontal: 19,
        marginBottom: CARD_GAP,
        opacity: enter.interpolate({
          inputRange: [0, 0.6],
          outputRange: [0, 1],
          extrapolate: "clamp",
        }),
        transform: [
          {
            translateY: enter.interpolate({
              inputRange: [0, 1],
              outputRange: [110, 0],
            }),
          },
        ],
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${card.title}. ${card.subtitle}`}
        onPress={onPress}
        style={({ pressed }) => ({
          height: CARD_H,
          borderRadius: 28,
          backgroundColor: "#fff",
          transform: [{ scale: pressed ? 0.985 : 1 }],
          ...shadow,
          shadowOpacity: 0.08,
          shadowRadius: 20,
        })}
      >
        {/* the picture stands on the card's lower edge and rises above its top */}
        <View
          style={{
            position: "absolute",
            left: 6,
            bottom: 2,
            width: 140,
            height: 30,
          }}
        >
          <GroundShadow width={140} height={30} opacity={0.3} />
        </View>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 12,
            bottom: 7,
            width: IMG_W,
            height: card.imgH,
          }}
        >
          <Image
            source={card.image}
            contentFit="fill"
            style={fitVisible(card.meta, IMG_W, card.imgH)}
          />
        </View>
        <View style={{ position: "absolute", left: 150, top: 34, right: 14 }}>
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
            {card.title}
          </Text>
          <Text
            style={{
              marginTop: 2,
              fontFamily: F.r,
              fontSize: 14,
              lineHeight: 20,
              color: C.ink,
            }}
          >
            {card.subtitle}
          </Text>
        </View>
        <View style={{ position: "absolute", right: 13, bottom: 13 }}>
          <IconifyIcon icon={circleArrowRight} size={22} stroke={1.3} />
        </View>
      </Pressable>
    </Animated.View>
  );
};

export default function Categories() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Menu" />
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 80,
          paddingBottom: NAV_HEIGHT + Math.max(bottom, 10) - CARD_GAP + 24,
        }}
      >
        {MENU_CARDS.map((c, i) => (
          <MenuCard
            key={c.id}
            card={c}
            index={i}
            onPress={() =>
              router.push({
                pathname: "/menu",
                params: { category: c.category, start: c.start },
              })
            }
          />
        ))}
      </ScrollView>
      <BottomNav active="menu" />
    </View>
  );
}
