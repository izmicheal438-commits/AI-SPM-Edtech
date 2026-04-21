import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Pressable } from "./Pressable";
import { router } from "expo-router";

type Props = {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightIcon?: React.ComponentProps<typeof Feather>["name"];
  onRightPress?: () => void;
};

export function ScreenHeader({
  title,
  subtitle,
  showBack,
  rightIcon,
  onRightPress,
}: Props) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 24) : insets.top;

  return (
    <View
      style={[
        styles.wrap,
        { paddingTop: topPad + 8, backgroundColor: c.background },
      ]}
    >
      <View style={styles.row}>
        {showBack ? (
          <Pressable
            onPress={() => router.back()}
            style={[styles.iconBtn, { backgroundColor: c.card, borderColor: c.border }]}
          >
            <Feather name="chevron-left" size={22} color={c.foreground} />
          </Pressable>
        ) : (
          <View style={styles.iconBtn} />
        )}
        <View style={styles.titleWrap}>
          <Text style={[styles.title, { color: c.foreground }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: c.mutedForeground }]} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
        {rightIcon ? (
          <Pressable
            onPress={onRightPress}
            style={[styles.iconBtn, { backgroundColor: c.card, borderColor: c.border }]}
          >
            <Feather name={rightIcon} size={20} color={c.foreground} />
          </Pressable>
        ) : (
          <View style={styles.iconBtn} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingBottom: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    borderColor: "transparent",
  },
  titleWrap: { flex: 1 },
  title: { fontFamily: "Inter_700Bold", fontSize: 22 },
  subtitle: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
});
