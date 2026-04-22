import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  View,
  ViewToken,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";
import { Pressable } from "@/components/Pressable";
import { markTutorialDone } from "@/lib/rewards";

type Slide = {
  title: string;
  body: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  gradient: [string, string];
  badge?: string;
  bullets?: string[];
};

const SLIDES: Slide[] = [
  {
    title: "Welcome to SPM Tutor",
    body: "Your private AI study partner for SPM. One-tap help in Bahasa Melayu and English, anytime.",
    icon: "book-open",
    gradient: ["#6366F1", "#8B5CF6"],
  },
  {
    title: "Study smarter, not harder",
    body: "Built-in tools tailored to every paper.",
    icon: "zap",
    gradient: ["#10B981", "#06B6D4"],
    bullets: [
      "Quiz Maker — instant past-year style MCQs",
      "Smart Notes — concise revision sheets",
      "Essay Marker — feedback in seconds",
      "Mock Exam — full timed papers",
    ],
  },
  {
    title: "Snap a question, get the answer",
    body: "Stuck on a Math, Physics or Chemistry problem? Snap a photo or upload from your gallery — the solver reads it and walks you through every step.",
    icon: "camera",
    gradient: ["#0EA5E9", "#6366F1"],
  },
  {
    title: "Flashcards that learn you",
    body: "Generate decks for any topic. Spaced-repetition schedules each card so you remember more, in less time.",
    icon: "layers",
    gradient: ["#F472B6", "#8B5CF6"],
  },
  {
    title: "Every SPM subject covered",
    body: "BM · English · Math · Add Math · Physics · Chemistry · Biology · Sejarah · Geography · Moral · Science · Pendidikan Islam · Accounting · Economics · Business.",
    icon: "grid",
    gradient: ["#14B8A6", "#84CC16"],
  },
  {
    title: "Earn XP. Build streaks.",
    body: "Daily quests, level-ups, 10 achievements and a daily reminder alarm keep you on track — like a game, but you actually learn.",
    icon: "award",
    gradient: ["#F59E0B", "#EF4444"],
  },
  {
    title: "Your personal AI Brain",
    body: "We track which topics give you trouble and build a personalised study plan that adapts as you improve.",
    icon: "cpu",
    gradient: ["#EC4899", "#A855F7"],
  },
  {
    title: "Premium · RM19/month",
    body: "Unlimited marking, full mock exams, deeper AI Brain, premium themes, ad-free. Save 35% with the yearly plan (RM149/year). The free tier already covers all the basics.",
    icon: "star",
    gradient: ["#F59E0B", "#A855F7"],
    badge: "Optional upgrade",
  },
];

const { width: SCREEN_W } = Dimensions.get("window");

function SlideView({ item, active }: { item: Slide; active: boolean }) {
  const c = useColors();
  const float = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (!active) return;
    float.value = 0;
    float.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.quad) })
      ),
      -1
    );
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) })
      ),
      -1
    );
  }, [active, float, pulse]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: float.value }, { scale: pulse.value }],
  }));

  return (
    <View style={[styles.slide, { width: SCREEN_W }]}>
      {active && (
        <>
          <Animated.View
            entering={FadeIn.duration(700)}
            style={[styles.glow, { backgroundColor: item.gradient[0] + "22" }]}
          />
          <Animated.View
            entering={FadeIn.delay(150).duration(900)}
            style={[
              styles.glowSmall,
              { backgroundColor: item.gradient[1] + "33" },
            ]}
          />
        </>
      )}
      <Animated.View style={iconStyle}>
        <LinearGradient
          colors={item.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconBig}
        >
          <Feather name={item.icon} size={56} color="#fff" />
        </LinearGradient>
      </Animated.View>
      {item.badge && active && (
        <Animated.View
          entering={FadeInDown.delay(150).duration(500)}
          style={[styles.badge, { backgroundColor: c.primary + "22" }]}
        >
          <Text style={[styles.badgeText, { color: c.primary }]}>
            {item.badge}
          </Text>
        </Animated.View>
      )}
      {active && (
        <Animated.Text
          entering={FadeInDown.delay(200).duration(550)}
          style={[styles.title, { color: c.foreground }]}
        >
          {item.title}
        </Animated.Text>
      )}
      {active && (
        <Animated.Text
          entering={FadeInDown.delay(320).duration(600)}
          style={[styles.body, { color: c.mutedForeground }]}
        >
          {item.body}
        </Animated.Text>
      )}
      {active && item.bullets && (
        <View style={{ marginTop: 18, alignSelf: "stretch", gap: 10 }}>
          {item.bullets.map((b, i) => (
            <Animated.View
              key={b}
              entering={FadeInUp.delay(400 + i * 90).duration(500)}
              style={[
                styles.bullet,
                { backgroundColor: c.card, borderColor: c.border },
              ]}
            >
              <View
                style={[styles.bulletDot, { backgroundColor: item.gradient[0] }]}
              />
              <Text style={[styles.bulletText, { color: c.foreground }]}>
                {b}
              </Text>
            </Animated.View>
          ))}
        </View>
      )}
    </View>
  );
}

export default function OnboardingScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);

  const onView = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
    }
  ).current;

  const finish = async () => {
    await markTutorialDone();
    router.replace("/");
  };

  const next = () => {
    if (index < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    } else {
      finish();
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: c.background }]}>
      <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
        <Text style={[styles.step, { color: c.mutedForeground }]}>
          {index + 1} / {SLIDES.length}
        </Text>
        <Pressable onPress={finish} haptic={false}>
          <Text style={[styles.skip, { color: c.mutedForeground }]}>Skip</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onView}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        renderItem={({ item, index: i }) => (
          <SlideView item={item} active={i === index} />
        )}
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i === index ? c.primary : c.border,
                  width: i === index ? 24 : 8,
                },
              ]}
            />
          ))}
        </View>
        <Pressable onPress={next} style={{ alignSelf: "stretch" }}>
          <LinearGradient
            colors={[c.primary, c.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.cta}
          >
            <Text style={styles.ctaText}>
              {index < SLIDES.length - 1 ? "Continue" : "Start studying"}
            </Text>
            <Feather name="arrow-right" size={18} color="#fff" />
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  step: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  skip: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  slide: {
    paddingHorizontal: 28,
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  glow: {
    position: "absolute",
    top: "18%",
    width: 260,
    height: 260,
    borderRadius: 130,
    opacity: 0.7,
  },
  glowSmall: {
    position: "absolute",
    bottom: "20%",
    right: 30,
    width: 140,
    height: 140,
    borderRadius: 70,
    opacity: 0.6,
  },
  iconBig: {
    width: 140,
    height: 140,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 18,
    elevation: 8,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 12,
  },
  badgeText: { fontFamily: "Inter_700Bold", fontSize: 11, letterSpacing: 0.5 },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    textAlign: "center",
    marginBottom: 12,
    letterSpacing: -0.4,
  },
  body: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 340,
  },
  bullet: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  bulletDot: { width: 8, height: 8, borderRadius: 4 },
  bulletText: { fontFamily: "Inter_500Medium", fontSize: 13.5, flex: 1 },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 8,
    gap: 18,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  dot: { height: 8, borderRadius: 4 },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
  },
  ctaText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 },
});
