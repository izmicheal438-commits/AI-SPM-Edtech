import React from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";
import { Pressable } from "@/components/Pressable";
import { ScreenHeader } from "@/components/ScreenHeader";

type Tool = {
  id: "quiz" | "notes" | "mark" | "exam" | "solve" | "flash";
  title: string;
  blurb: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  gradient: [string, string];
  pro?: boolean;
};

const TOOLS: Tool[] = [
  {
    id: "quiz",
    title: "Quizzes",
    blurb: "5 SPM-style MCQs",
    icon: "help-circle",
    gradient: ["#6366F1", "#8B5CF6"],
  },
  {
    id: "notes",
    title: "Notes",
    blurb: "Concise revision bullets",
    icon: "file-text",
    gradient: ["#10B981", "#06B6D4"],
  },
  {
    id: "mark",
    title: "Marker",
    blurb: "Score & improve answer",
    icon: "check-circle",
    gradient: ["#F59E0B", "#EF4444"],
  },
  {
    id: "exam",
    title: "Mock Exam",
    blurb: "Mini paper + scheme",
    icon: "clipboard",
    gradient: ["#EC4899", "#A855F7"],
  },
  {
    id: "solve",
    title: "Solver",
    blurb: "Math & science steps",
    icon: "trending-up",
    gradient: ["#3B82F6", "#0EA5E9"],
  },
  {
    id: "flash",
    title: "Flashcards",
    blurb: "Spaced repetition deck",
    icon: "layers",
    gradient: ["#F59E0B", "#EF4444"],
    pro: true,
  },
];

export default function StudyScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const webBottom = Platform.OS === "web" ? 100 : 0;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScreenHeader title="Study" subtitle="Pick a tool to start" />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 14,
          paddingBottom: insets.bottom + 80 + webBottom,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.push("/chat")} style={styles.chatWrap}>
          <LinearGradient
            colors={[c.primary, c.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.chatCard}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(255,255,255,0.18)",
              }}
            >
              <Feather name="message-circle" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.chatTitle}>AI Tutor Chat</Text>
              <Text style={styles.chatSub}>
                Ask anything — get exam-ready answers
              </Text>
            </View>
            <Feather name="arrow-right" size={20} color="#fff" />
          </LinearGradient>
        </Pressable>

        <Text style={[styles.section, { color: c.foreground }]}>Tools</Text>

        <View style={styles.grid}>
          {TOOLS.map((t, i) => (
            <Animated.View
              key={t.id}
              entering={FadeInDown.delay(80 + i * 60).duration(380)}
              style={styles.cellWrap}
            >
              <Pressable
                onPress={() =>
                  t.pro ? router.push("/premium") : router.push(`/tool/${t.id}`)
                }
                style={[
                  styles.card,
                  { backgroundColor: c.card, borderColor: c.border },
                ]}
              >
                <LinearGradient
                  colors={t.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.cardIcon}
                >
                  <Feather name={t.icon} size={20} color="#fff" />
                </LinearGradient>
                <View style={styles.cardTitleRow}>
                  <Text
                    style={[styles.cardTitle, { color: c.foreground }]}
                    numberOfLines={1}
                  >
                    {t.title}
                  </Text>
                  {t.pro && (
                    <View style={styles.proBadge}>
                      <Text style={styles.proBadgeText}>PRO</Text>
                    </View>
                  )}
                </View>
                <Text
                  style={[styles.cardBlurb, { color: c.mutedForeground }]}
                  numberOfLines={2}
                >
                  {t.blurb}
                </Text>
              </Pressable>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  chatWrap: { paddingHorizontal: 6, marginTop: 4, marginBottom: 18 },
  chatCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 20,
  },
  chatTitle: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 17 },
  chatSub: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginTop: 2,
  },
  section: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    paddingHorizontal: 8,
    marginBottom: 10,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
    paddingHorizontal: 6,
  },
  cellWrap: { width: "48.5%" },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    minHeight: 130,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 3,
  },
  proBadge: {
    backgroundColor: "#F59E0B",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  proBadgeText: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 0.5,
  },
  cardIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  cardTitle: { fontFamily: "Inter_700Bold", fontSize: 15, flex: 1 },
  cardBlurb: { fontFamily: "Inter_400Regular", fontSize: 11, lineHeight: 15 },
});
