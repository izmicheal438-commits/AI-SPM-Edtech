import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { Pressable } from "@/components/Pressable";
import { ScreenHeader } from "@/components/ScreenHeader";

type Tip = {
  id: string;
  title: string;
  short: string;
  steps: string[];
  icon: React.ComponentProps<typeof Feather>["name"];
  color: string;
};

const TIPS: Tip[] = [
  {
    id: "active_recall",
    title: "Active Recall",
    short: "Pull info from memory instead of re-reading.",
    icon: "rotate-cw",
    color: "#6366F1",
    steps: [
      "Read a topic once, then close the book.",
      "Try to write/say everything you remember.",
      "Open the book and fill what you missed.",
      "Repeat the next day with the same topic.",
    ],
  },
  {
    id: "spaced_rep",
    title: "Spaced Repetition",
    short: "Review at increasing intervals to lock memory in.",
    icon: "calendar",
    color: "#10B981",
    steps: [
      "Day 1 — learn a new topic.",
      "Day 2 — quick review (10 min).",
      "Day 4 — quiz yourself.",
      "Day 7 & 14 — review again.",
    ],
  },
  {
    id: "pomodoro",
    title: "Pomodoro 25/5",
    short: "Short focused blocks beat long unfocused sessions.",
    icon: "clock",
    color: "#F59E0B",
    steps: [
      "Pick one topic and a timer.",
      "Study for 25 minutes — no phone, no tabs.",
      "Take a 5 min break — stand up, drink water.",
      "After 4 rounds, take a 20–30 min break.",
    ],
  },
  {
    id: "feynman",
    title: "Feynman Technique",
    short: "If you can't explain it simply, you don't know it.",
    icon: "users",
    color: "#EC4899",
    steps: [
      "Pick a concept and write the title on paper.",
      "Explain it like you're teaching a Form 1 student.",
      "Find gaps where you got stuck or used jargon.",
      "Re-learn those gaps and try again.",
    ],
  },
  {
    id: "mind_map",
    title: "Mind Mapping",
    short: "Connect topics visually for big-picture clarity.",
    icon: "git-branch",
    color: "#8B5CF6",
    steps: [
      "Write the main topic in the centre.",
      "Branch out 4–6 sub-topics.",
      "Add facts, formulas, examples on each branch.",
      "Use colours per branch for visual memory.",
    ],
  },
  {
    id: "past_year",
    title: "Past-Year Drilling",
    short: "Real questions tell you exactly what SPM expects.",
    icon: "clipboard",
    color: "#0EA5E9",
    steps: [
      "Pick 1 past-year paper per week.",
      "Time yourself like the real exam.",
      "Mark using the official scheme.",
      "Log every wrong topic into the Brain tab.",
    ],
  },
  {
    id: "rest",
    title: "Sleep, Food, Movement",
    short: "Your brain stores memory while you sleep.",
    icon: "heart",
    color: "#EF4444",
    steps: [
      "Sleep 7–8 hours — non-negotiable before exams.",
      "Eat protein + complex carbs, avoid energy drinks.",
      "Walk or stretch 10 min between sessions.",
      "Drink water — dehydration kills focus.",
    ],
  },
];

export default function StudyTipsScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<string | null>("active_recall");

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScreenHeader
        title="Study Techniques"
        subtitle="Proven methods top scorers use"
        showBack
      />
      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 32,
          gap: 12,
        }}
        showsVerticalScrollIndicator={false}
      >
        {TIPS.map((t) => {
          const isOpen = open === t.id;
          return (
            <View
              key={t.id}
              style={[
                styles.card,
                { backgroundColor: c.card, borderColor: c.border },
              ]}
            >
              <Pressable
                haptic={false}
                onPress={() => setOpen(isOpen ? null : t.id)}
                style={styles.head}
              >
                <View
                  style={[styles.icon, { backgroundColor: t.color + "22" }]}
                >
                  <Feather name={t.icon} size={18} color={t.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.title, { color: c.foreground }]}>
                    {t.title}
                  </Text>
                  <Text
                    style={[styles.short, { color: c.mutedForeground }]}
                    numberOfLines={isOpen ? undefined : 1}
                  >
                    {t.short}
                  </Text>
                </View>
                <Feather
                  name={isOpen ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={c.mutedForeground}
                />
              </Pressable>
              {isOpen && (
                <View style={[styles.body, { borderTopColor: c.border }]}>
                  {t.steps.map((step, i) => (
                    <View key={i} style={styles.stepRow}>
                      <View
                        style={[
                          styles.stepNum,
                          { backgroundColor: t.color + "22" },
                        ]}
                      >
                        <Text style={[styles.stepNumText, { color: t.color }]}>
                          {i + 1}
                        </Text>
                      </View>
                      <Text
                        style={[styles.stepText, { color: c.foreground }]}
                      >
                        {step}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, overflow: "hidden" },
  head: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontFamily: "Inter_700Bold", fontSize: 15 },
  short: { fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 3, lineHeight: 16 },
  body: { padding: 14, gap: 10, borderTopWidth: 1 },
  stepRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  stepNumText: { fontFamily: "Inter_700Bold", fontSize: 12 },
  stepText: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    lineHeight: 19,
  },
});
