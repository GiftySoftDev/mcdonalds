import { useEffect, useRef, type ReactNode } from "react";
import { Animated, Easing, type StyleProp, type ViewStyle } from "react-native";

/** Slides its content up from the bottom and fades it in. `index` staggers a list, one after another. */
export const Rise = ({
  index = 0,
  children,
  style,
}: {
  index?: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) => {
  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 560,
      delay: 100 + Math.min(index, 8) * 110,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: true,
    }).start();
  }, [enter, index]);
  return (
    <Animated.View
      style={[
        {
          opacity: enter.interpolate({
            inputRange: [0, 0.6],
            outputRange: [0, 1],
            extrapolate: "clamp",
          }),
          transform: [
            {
              translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [90, 0] }),
            },
          ],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
};
