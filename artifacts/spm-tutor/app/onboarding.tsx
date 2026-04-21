import React, { useRef, useState } from "react";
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

import { useColors } from "@/hooks/useColors";
import { Pressable } from "@/components/Pressable";
import { markTutorialDone } from "@/lib/rewards";

type Slide = {
  title: string;
  body: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  gradient: [string, string];
  badge?: string;
};

const SLIDES: Slide[] = [
  {
    title: "Welcome to SPM Tutor",
    body: "Your private AI study partner for SPM. One-tap help for every paper, in BM and English.",
    icon: "book-open",
    gradient: ["#6366F1", "#8B5CF6"],
  },
  {
    title: "Smart Study Tools",
    body: "Generate quizzes, smart notes, mark your essays, run mock exams and solve problems step-by-step.",
    icon: "zap",
    gradient: ["#10B981", "#06B6D4"],
  },
  {
    title: "Earn XP & Streaks",
    body: "Every study session earns XP. Daily quests, streaks and 10 achievements keep you on track.",
    icon: "award",
    gradient: ["#F59E0B", "#EF4444"],
  },
  {
    title: "Your AI Brain",
    body: "We remember what you struggle with and build a personalised study plan in seconds.",
    icon: "cpu",
    gradient: ["#EC4899", "#A855F7"],
  },
  {
    title: "Premium · RM5/month",
    body: "Exam simulation, unlimited marking, full AI Brain, ad-free, premium themes. Free tier covers all the basics.",
    icon: "star",
    gradient: ["#F59E0B", "#A855F7"],
    badge: "Coming soon",
  },
];

const { width: SCREEN_W } = Dimensions.get("window");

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
        <View />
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
        renderItem={({ item }) => (
          <View style={[styles.slide, { width: SCREEN_W }]}>
            <LinearGradient
              colors={item.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.iconBig}
            >
              <Feather name={item.icon} size={56} color="#fff" />
            </LinearGradient>
            {item.badge && (
              <View
                style={[styles.badge, { backgroundColor: c.primary + "22" }]}
              >
                <Text style={[styles.badgeText, { color: c.primary }]}>
                  {item.badge}
                </Text>
              </View>
            )}
            <Text style={[styles.title, { color: c.foreground }]}>
              {item.title}
            </Text>
            <Text style={[styles.body, { color: c.mutedForeground }]}>
              {item.body}
            </Text>
          </View>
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
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  skip: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  slide: {
    paddingHorizontal: 28,
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  iconBig: {
    width: 140,
    height: 140,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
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
    maxWidth: 320,
  },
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
