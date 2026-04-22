import React, { useEffect } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";
import { Pressable } from "@/components/Pressable";

const FEATURES: {
  icon: React.ComponentProps<typeof Feather>["name"];
  title: string;
  blurb: string;
  color: string;
}[] = [
  {
    icon: "zap",
    title: "Unlimited AI tutor",
    blurb: "No daily limits on chat, quizzes or solver.",
    color: "#F59E0B",
  },
  {
    icon: "layers",
    title: "Spaced-repetition flashcards",
    blurb: "Auto-generated decks for every weak topic.",
    color: "#8B5CF6",
  },
  {
    icon: "image",
    title: "Photo solver",
    blurb: "Snap a question — get worked solutions.",
    color: "#06B6D4",
  },
  {
    icon: "trending-up",
    title: "Predicted exam grade",
    blurb: "Live grade forecast based on your activity.",
    color: "#10B981",
  },
  {
    icon: "bookmark",
    title: "Past-year vault",
    blurb: "Searchable bank of SPM trial papers.",
    color: "#EC4899",
  },
  {
    icon: "wifi-off",
    title: "Offline mode",
    blurb: "Saved notes & flashcards without data.",
    color: "#3B82F6",
  },
];

export default function PremiumScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const webBottom = Platform.OS === "web" ? 100 : 0;

  const glow = useSharedValue(0);
  useEffect(() => {
    glow.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
  }, [glow]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.45 + glow.value * 0.45,
    transform: [{ scale: 1 + glow.value * 0.06 }],
  }));

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 100 + webBottom,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={[
              styles.iconBtn,
              { backgroundColor: c.card, borderColor: c.border },
            ]}
          >
            <Feather name="x" size={18} color={c.foreground} />
          </Pressable>
        </View>

        <Animated.View entering={FadeInUp.duration(450)} style={styles.heroWrap}>
          <Animated.View style={[styles.glow, glowStyle]}>
            <LinearGradient
              colors={["#F59E0B", "#EF4444", "#EC4899"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.crownBg}
            >
              <Feather name="award" size={44} color="#fff" />
            </LinearGradient>
          </Animated.View>
          <Text style={[styles.heroTitle, { color: c.foreground }]}>
            SPM Tutor <Text style={{ color: "#F59E0B" }}>Pro</Text>
          </Text>
          <Text style={[styles.heroSub, { color: c.mutedForeground }]}>
            Unlock the full study arsenal. Built for top scorers.
          </Text>
        </Animated.View>

        <View style={styles.plansRow}>
          <Animated.View
            entering={FadeInDown.delay(80).duration(400)}
            style={[
              styles.planCard,
              { backgroundColor: c.card, borderColor: c.border },
            ]}
          >
            <Text style={[styles.planTitle, { color: c.mutedForeground }]}>
              Monthly
            </Text>
            <Text style={[styles.planPrice, { color: c.foreground }]}>
              RM 19
            </Text>
            <Text style={[styles.planUnit, { color: c.mutedForeground }]}>
              / month
            </Text>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(140).duration(400)}
            style={styles.planCardWrap}
          >
            <LinearGradient
              colors={["#F59E0B", "#EF4444"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.planCardPro}
            >
              <View style={styles.bestTag}>
                <Text style={styles.bestTagText}>BEST VALUE</Text>
              </View>
              <Text style={styles.planTitlePro}>Yearly</Text>
              <Text style={styles.planPricePro}>RM 149</Text>
              <Text style={styles.planUnitPro}>/ year · save 35%</Text>
            </LinearGradient>
          </Animated.View>
        </View>

        <View style={styles.list}>
          {FEATURES.map((f, i) => (
            <Animated.View
              key={f.title}
              entering={FadeInDown.delay(200 + i * 60).duration(380)}
              style={[
                styles.featRow,
                { backgroundColor: c.card, borderColor: c.border },
              ]}
            >
              <View
                style={[
                  styles.featIcon,
                  { backgroundColor: f.color + "22" },
                ]}
              >
                <Feather name={f.icon} size={18} color={f.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.featTitle, { color: c.foreground }]}>
                  {f.title}
                </Text>
                <Text
                  style={[styles.featBlurb, { color: c.mutedForeground }]}
                >
                  {f.blurb}
                </Text>
              </View>
              <Feather name="lock" size={16} color={c.mutedForeground} />
            </Animated.View>
          ))}
        </View>

        <Animated.View
          entering={FadeInDown.delay(700).duration(400)}
          style={styles.ctaWrap}
        >
          <Pressable
            onPress={() => router.back()}
            style={styles.cta}
            haptic
          >
            <LinearGradient
              colors={["#F59E0B", "#EF4444"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.ctaInner}
            >
              <Feather name="bell" size={18} color="#fff" />
              <Text style={styles.ctaText}>Notify me when Pro launches</Text>
            </LinearGradient>
          </Pressable>
          <Text
            style={[styles.fineprint, { color: c.mutedForeground }]}
          >
            Pro is coming soon. We'll let you know the moment it's live —
            no charges until then.
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  heroWrap: { alignItems: "center", paddingHorizontal: 24, marginBottom: 24 },
  glow: { marginBottom: 18 },
  crownBg: {
    width: 96,
    height: 96,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    letterSpacing: -0.4,
    marginBottom: 8,
    textAlign: "center",
  },
  heroSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 320,
  },
  plansRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 22,
  },
  planCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    alignItems: "center",
    gap: 4,
  },
  planTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  planPrice: { fontFamily: "Inter_700Bold", fontSize: 24 },
  planUnit: { fontFamily: "Inter_400Regular", fontSize: 12 },
  planCardWrap: { flex: 1 },
  planCardPro: {
    borderRadius: 18,
    padding: 16,
    alignItems: "center",
    gap: 4,
    overflow: "hidden",
  },
  bestTag: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.25)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  bestTagText: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 0.7,
  },
  planTitlePro: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  planPricePro: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 24,
  },
  planUnitPro: {
    color: "rgba(255,255,255,0.92)",
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  list: { paddingHorizontal: 16, gap: 10, marginBottom: 24 },
  featRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  featIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  featTitle: { fontFamily: "Inter_700Bold", fontSize: 14, marginBottom: 2 },
  featBlurb: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 17,
  },
  ctaWrap: { paddingHorizontal: 16, gap: 12 },
  cta: { borderRadius: 18, overflow: "hidden" },
  ctaInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
  },
  ctaText: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 15,
  },
  fineprint: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    textAlign: "center",
    lineHeight: 16,
  },
});
