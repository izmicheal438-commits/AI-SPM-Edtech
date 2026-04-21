import React, { useRef } from "react";
import {
  Animated,
  Pressable as RNPressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from "react-native";
import * as Haptics from "expo-haptics";

type Props = PressableProps & {
  style?: StyleProp<ViewStyle>;
  haptic?: boolean;
  scaleTo?: number;
};

export function Pressable({
  style,
  children,
  haptic = true,
  scaleTo = 0.97,
  onPressIn,
  onPressOut,
  onPress,
  ...rest
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <RNPressable
      {...rest}
      style={style}
      onPressIn={(e) => {
        Animated.spring(scale, {
          toValue: scaleTo,
          useNativeDriver: true,
          speed: 50,
          bounciness: 0,
        }).start();
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 50,
          bounciness: 8,
        }).start();
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (haptic) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
        onPress?.(e);
      }}
    >
      <Animated.View
        style={{
          flex: 1,
          alignSelf: "stretch",
          transform: [{ scale }],
        }}
      >
        {children}
      </Animated.View>
    </RNPressable>
  );
}
