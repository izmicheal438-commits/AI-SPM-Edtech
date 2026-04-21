import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { useColors } from "@/hooks/useColors";
import { Pressable } from "@/components/Pressable";
import { ScreenHeader } from "@/components/ScreenHeader";
import {
  getStats,
  getWeakTopics,
  removeWeakTopic,
  type Stats,
  type WeakTopic,
} from "@/lib/gamification";
import { generateSpm } from "@/lib/api";

export default function BrainScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<Stats | null>(null);
  const [weak, setWeak] = useState<WeakTopic[]>([]);
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(() => {
    Promise.all([getStats(), getWeakTopics()]).then(([s, w]) => {
      setStats(s);
      setWeak(w);
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const generateInsight = async () => {
    setLoading(true);
    try {
      const topicsTxt = weak.length
        ? weak
            .slice(0, 5)
            .map((w) => `${w.topic}${w.subject ? ` (${w.subject})` : ""}`)
            .join(", ")
        : "no specific weak topics yet";
      const summary = `Student stats — Level XP: ${stats?.xp ?? 0}, streak: ${
        stats?.streak ?? 0
      } days, sessions: ${stats?.totalSessions ?? 0}. Weak topics: ${topicsTxt}.`;
      const prompt = `${summary} Give a concrete 3-bullet study plan for the next 3 days. Be specific. Mention topics by name.`;
      const txt = await generateSpm({ task: "chat", input: prompt });
      setInsight(txt);
    } catch {
      setInsight("Couldn't reach AI. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id: string) => {
    await removeWeakTopic(id);
    refresh();
  };

  const webBottom = Platform.OS === "web" ? 100 : 0;
  const totalSessions = stats?.totalSessions ?? 0;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScreenHeader title="AI Brain" subtitle="Your personal study coach" />
      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 80 + webBottom,
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statRow}>
          <View
            style={[
              styles.statBox,
              { backgroundColor: c.card, borderColor: c.border },
            ]}
          >
            <Text style={[styles.statValue, { color: c.foreground }]}>
              {totalSessions}
            </Text>
            <Text style={[styles.statLabel, { color: c.mutedForeground }]}>
              Sessions
            </Text>
          </View>
          <View
            style={[
              styles.statBox,
              { backgroundColor: c.card, borderColor: c.border },
            ]}
          >
            <Text style={[styles.statValue, { color: c.foreground }]}>
              {weak.length}
            </Text>
            <Text style={[styles.statLabel, { color: c.mutedForeground }]}>
              Weak topics
            </Text>
          </View>
          <View
            style={[
              styles.statBox,
              { backgroundColor: c.card, borderColor: c.border },
            ]}
          >
            <Text style={[styles.statValue, { color: c.foreground }]}>
              {stats?.taskCounts.quiz ?? 0}
            </Text>
            <Text style={[styles.statLabel, { color: c.mutedForeground }]}>
              Quizzes
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push("/study-tips")}
          style={[
            styles.tipsLink,
            { backgroundColor: c.card, borderColor: c.border },
          ]}
        >
          <View style={[styles.tipsIcon, { backgroundColor: c.primary + "22" }]}>
            <Feather name="book" size={16} color={c.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.tipsTitle, { color: c.foreground }]}>
              Study Techniques
            </Text>
            <Text style={[styles.tipsSub, { color: c.mutedForeground }]}>
              7 proven methods top scorers use
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={c.mutedForeground} />
        </Pressable>

        <Pressable onPress={generateInsight} disabled={loading}>
          <LinearGradient
            colors={[c.primary, c.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.insightBtn}
          >
            <Feather name="cpu" size={18} color="#fff" />
            <Text style={styles.insightText}>
              {loading ? "Thinking…" : "Get AI study plan"}
            </Text>
            {loading && <ActivityIndicator color="#fff" size="small" />}
          </LinearGradient>
        </Pressable>

        {insight && (
          <View
            style={[
              styles.insightCard,
              { backgroundColor: c.card, borderColor: c.border },
            ]}
          >
            <View style={styles.insightHead}>
              <Feather name="zap" size={16} color={c.primary} />
              <Text style={[styles.insightTitle, { color: c.foreground }]}>
                Your plan
              </Text>
            </View>
            <Text
              selectable
              style={[styles.insightBody, { color: c.foreground }]}
            >
              {insight}
            </Text>
          </View>
        )}

        <Text style={[styles.section, { color: c.foreground }]}>
          Weak topics
        </Text>

        {weak.length === 0 ? (
          <View
            style={[
              styles.empty,
              { backgroundColor: c.card, borderColor: c.border },
            ]}
          >
            <Feather name="check-circle" size={28} color={c.success} />
            <Text style={[styles.emptyTitle, { color: c.foreground }]}>
              No weak spots yet
            </Text>
            <Text style={[styles.emptyHint, { color: c.mutedForeground }]}>
              Mark topics you struggle with from the Study tools.
            </Text>
            <Pressable
              onPress={() => router.push("/study")}
              style={[styles.emptyBtn, { backgroundColor: c.primary }]}
            >
              <Text style={styles.emptyBtnText}>Open Study</Text>
            </Pressable>
          </View>
        ) : (
          <View
            style={[
              styles.weakWrap,
              { backgroundColor: c.card, borderColor: c.border },
            ]}
          >
            {weak.map((w, idx) => (
              <View
                key={w.id}
                style={[
                  styles.weakRow,
                  idx > 0 && {
                    borderTopWidth: 1,
                    borderTopColor: c.border,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.weakTopic, { color: c.foreground }]}
                    numberOfLines={1}
                  >
                    {w.topic}
                  </Text>
                  <Text
                    style={[styles.weakMeta, { color: c.mutedForeground }]}
                    numberOfLines={1}
                  >
                    {w.subject ?? "General"} · seen {w.count}×
                  </Text>
                </View>
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: "/tool/notes",
                      params: { prefill: w.topic },
                    } as never)
                  }
                  style={[
                    styles.weakAction,
                    { backgroundColor: c.primary + "18" },
                  ]}
                >
                  <Feather name="book-open" size={14} color={c.primary} />
                  <Text style={[styles.weakActionText, { color: c.primary }]}>
                    Study
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => remove(w.id)}
                  style={[styles.weakRemove]}
                >
                  <Feather name="x" size={16} color={c.mutedForeground} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  statRow: { flexDirection: "row", gap: 10 },
  statBox: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
    gap: 4,
  },
  statValue: { fontFamily: "Inter_700Bold", fontSize: 22 },
  statLabel: { fontFamily: "Inter_500Medium", fontSize: 11 },
  insightBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
  },
  insightText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 15 },
  insightCard: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 10 },
  insightHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  insightTitle: { fontFamily: "Inter_700Bold", fontSize: 15 },
  insightBody: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 22,
  },
  section: { fontFamily: "Inter_700Bold", fontSize: 16, marginTop: 6 },
  empty: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: { fontFamily: "Inter_700Bold", fontSize: 16 },
  emptyHint: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    textAlign: "center",
  },
  emptyBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 6,
  },
  emptyBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 13 },
  weakWrap: { borderRadius: 18, borderWidth: 1, overflow: "hidden" },
  weakRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
  },
  weakTopic: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  weakMeta: { fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 },
  weakAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  weakActionText: { fontFamily: "Inter_700Bold", fontSize: 12 },
  weakRemove: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  tipsLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  tipsIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  tipsTitle: { fontFamily: "Inter_700Bold", fontSize: 14 },
  tipsSub: { fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 },
});
