import React from "react";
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

import { useColors } from "@/hooks/useColors";
import { Pressable } from "@/components/Pressable";

type Tool = {
  id: "quiz" | "notes" | "mark" | "exam" | "solve";
  title: string;
  blurb: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  gradient: [string, string];
};

const TOOLS: Tool[] = [
  {
    id: "quiz",
    title: "Quiz Generator",
    blurb: "5 SPM-style MCQs from any topic",
    icon: "help-circle",
    gradient: ["#6366F1", "#8B5CF6"],
  },
  {
    id: "notes",
    title: "Smart Notes",
    blurb: "Concise revision bullets",
    icon: "file-text",
    gradient: ["#10B981", "#06B6D4"],
  },
  {
    id: "mark",
    title: "AI Marker",
    blurb: "Score and improve your answer",
    icon: "check-circle",
    gradient: ["#F59E0B", "#EF4444"],
  },
  {
    id: "exam",
    title: "Mock Exam",
    blurb: "Mini paper + marking scheme",
    icon: "clipboard",
    gradient: ["#EC4899", "#A855F7"],
  },
  {
    id: "solve",
    title: "Step Solver",
    blurb: "Math & science worked solutions",
    icon: "trending-up",
    gradient: ["#3B82F6", "#0EA5E9"],
  },
];

export default function HomeScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 24) : insets.top;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{
        paddingTop: topPad + 16,
        paddingBottom: insets.bottom + 120,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headWrap}>
        <Text style={[styles.greeting, { color: c.mutedForeground }]}>
          Selamat datang
        </Text>
        <Text style={[styles.title, { color: c.foreground }]}>
          Your SPM tutor,{"\n"}always on.
        </Text>
      </View>

      <Pressable
        onPress={() => router.push("/chat")}
        style={styles.heroWrap}
      >
        <LinearGradient
          colors={[c.primary, c.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.heroEyebrow}>Ask anything</Text>
            <Text style={styles.heroTitle}>Open AI Chat</Text>
            <Text style={styles.heroSub}>
              Type a question, get an exam-ready answer.
            </Text>
          </View>
          <View style={styles.heroIcon}>
            <Feather name="arrow-up-right" size={26} color="#fff" />
          </View>
        </LinearGradient>
      </Pressable>

      <Text style={[styles.section, { color: c.foreground }]}>Tools</Text>

      <View style={styles.grid}>
        {TOOLS.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => router.push(`/tool/${t.id}`)}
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
            <Text style={[styles.cardTitle, { color: c.foreground }]}>
              {t.title}
            </Text>
            <Text style={[styles.cardBlurb, { color: c.mutedForeground }]}>
              {t.blurb}
            </Text>
          </Pressable>
        ))}
      </View>

      <View
        style={[
          styles.tip,
          { backgroundColor: c.card, borderColor: c.border },
        ]}
      >
        <Feather name="info" size={16} color={c.primary} />
        <Text style={[styles.tipText, { color: c.mutedForeground }]}>
          Answers are tuned for the Malaysian SPM syllabus (Form 4 & 5).
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headWrap: { paddingHorizontal: 20, marginBottom: 18 },
  greeting: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  heroWrap: { paddingHorizontal: 20, marginBottom: 28 },
  hero: {
    borderRadius: 24,
    padding: 22,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 130,
  },
  heroEyebrow: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  heroTitle: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    marginBottom: 4,
  },
  heroSub: {
    color: "rgba(255,255,255,0.92)",
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 19,
  },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  section: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 14,
    gap: 0,
  },
  card: {
    width: "48%",
    margin: "1%",
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    minHeight: 140,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  cardTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    marginBottom: 4,
  },
  cardBlurb: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 17,
  },
  tip: {
    marginHorizontal: 20,
    marginTop: 24,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  tipText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
});
