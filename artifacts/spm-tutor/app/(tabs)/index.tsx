import React, { useCallback, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { useColors } from "@/hooks/useColors";
import { Pressable } from "@/components/Pressable";
import {
  daysUntil,
  getExamDate,
  getQuest,
  getStats,
  levelFromXP,
  type DailyQuest,
  type Stats,
} from "@/lib/gamification";
import { dismissReminder, shouldShowReminder } from "@/lib/rewards";
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useEffect } from "react";

const SUBJECTS_OF_DAY = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Add Math",
  "Sejarah",
  "English",
];

export default function HomeScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<Stats | null>(null);
  const [quest, setQuest] = useState<DailyQuest | null>(null);
  const [examDate, setExam] = useState<string | null>(null);
  const [askInput, setAskInput] = useState("");
  const [showReminder, setShowReminder] = useState(false);

  const submitAsk = () => {
    const q = askInput.trim();
    if (!q) return;
    setAskInput("");
    router.push({ pathname: "/chat", params: { q } } as never);
  };

  useFocusEffect(
    useCallback(() => {
      Promise.all([
        getStats(),
        getQuest(),
        getExamDate(),
        shouldShowReminder(),
      ]).then(([s, q, e, r]) => {
        setStats(s);
        setQuest(q);
        setExam(e);
        setShowReminder(r);
      });
    }, [])
  );

  const dismissBanner = async () => {
    setShowReminder(false);
    await dismissReminder();
  };

  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 24) : insets.top;
  const webBottom = Platform.OS === "web" ? 100 : 0;
  const xp = stats?.xp ?? 0;
  const lvl = levelFromXP(xp);
  const pct = Math.min(1, lvl.into / lvl.need);
  const streak = stats?.streak ?? 0;
  const examDays = examDate ? daysUntil(examDate) : null;
  const daySubject =
    SUBJECTS_OF_DAY[new Date().getDay() % SUBJECTS_OF_DAY.length];

  const flame = useSharedValue(0);
  const barAnim = useSharedValue(0);
  useEffect(() => {
    if (streak > 0) {
      flame.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 700, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 700, easing: Easing.in(Easing.quad) })
        ),
        -1,
        true
      );
    } else {
      flame.value = 0;
    }
  }, [streak, flame]);
  useEffect(() => {
    barAnim.value = withTiming(pct, { duration: 900, easing: Easing.out(Easing.cubic) });
  }, [pct, barAnim]);

  const flameStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + flame.value * 0.18 }],
  }));
  const barStyle = useAnimatedStyle(() => ({
    width: `${barAnim.value * 100}%`,
  }));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{
        paddingTop: topPad + 16,
        paddingBottom: insets.bottom + 80 + webBottom,
      }}
      showsVerticalScrollIndicator={false}
    >
      {showReminder && (
        <Animated.View
          entering={FadeInDown.duration(350)}
          style={[styles.reminder, { backgroundColor: c.warning + "22", borderColor: c.warning }]}
        >
          <Feather name="bell" size={16} color={c.warning} />
          <Text style={[styles.reminderText, { color: c.foreground }]}>
            Time to study! Keep your streak alive.
          </Text>
          <Pressable onPress={dismissBanner} haptic={false}>
            <Feather name="x" size={16} color={c.mutedForeground} />
          </Pressable>
        </Animated.View>
      )}

      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.greet, { color: c.mutedForeground }]}>
            Selamat datang
          </Text>
          <Text style={[styles.title, { color: c.foreground }]}>
            Level {lvl.level} Scholar
          </Text>
        </View>
        <View
          style={[
            styles.streakChip,
            {
              backgroundColor: streak > 0 ? "#F59E0B22" : c.card,
              borderColor: streak > 0 ? "#F59E0B" : c.border,
            },
          ]}
        >
          <Animated.View style={flameStyle}>
            <Feather
              name="zap"
              size={14}
              color={streak > 0 ? "#F59E0B" : c.mutedForeground}
            />
          </Animated.View>
          <Text
            style={[
              styles.streakText,
              { color: streak > 0 ? "#F59E0B" : c.mutedForeground },
            ]}
          >
            {streak} day{streak === 1 ? "" : "s"}
          </Text>
        </View>
      </View>

      <Animated.View entering={FadeInDown.delay(50).duration(400)} style={styles.section}>
        <View
          style={[
            styles.xpCard,
            { backgroundColor: c.card, borderColor: c.border },
          ]}
        >
          <View style={styles.xpRow}>
            <Text style={[styles.xpLabel, { color: c.mutedForeground }]}>
              XP Progress
            </Text>
            <Text style={[styles.xpValue, { color: c.foreground }]}>
              {xp} XP
            </Text>
          </View>
          <View style={[styles.bar, { backgroundColor: c.muted }]}>
            <Animated.View style={[styles.barFill, barStyle]}>
              <LinearGradient
                colors={[c.primary, c.accent]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          </View>
          <Text style={[styles.xpHint, { color: c.mutedForeground }]}>
            {lvl.need - lvl.into} XP to Level {lvl.level + 1}
          </Text>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.dualRow}>
        <Pressable
          onPress={() => router.push("/profile")}
          style={[
            styles.dualCard,
            { backgroundColor: c.card, borderColor: c.border },
          ]}
        >
          <View
            style={[
              styles.dualIcon,
              { backgroundColor: examDays != null ? "#EF444422" : c.muted },
            ]}
          >
            <Feather
              name="calendar"
              size={18}
              color={examDays != null ? "#EF4444" : c.mutedForeground}
            />
          </View>
          <Text style={[styles.dualLabel, { color: c.mutedForeground }]}>
            SPM in
          </Text>
          <Text style={[styles.dualValue, { color: c.foreground }]}>
            {examDays != null
              ? examDays > 0
                ? `${examDays} day${examDays === 1 ? "" : "s"}`
                : examDays === 0
                ? "Today!"
                : "Done"
              : "Set date"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push("/brain")}
          style={[
            styles.dualCard,
            { backgroundColor: c.card, borderColor: c.border },
          ]}
        >
          <View style={[styles.dualIcon, { backgroundColor: c.primary + "22" }]}>
            <Feather name="target" size={18} color={c.primary} />
          </View>
          <Text style={[styles.dualLabel, { color: c.mutedForeground }]}>
            Today's focus
          </Text>
          <Text style={[styles.dualValue, { color: c.foreground }]}>
            {daySubject}
          </Text>
        </Pressable>
      </Animated.View>

      <View style={styles.tipsRow}>
        <Pressable
          onPress={() => router.push("/study-tips")}
          style={[
            styles.tipsBtn,
            { backgroundColor: c.card, borderColor: c.border },
          ]}
        >
          <Feather name="book" size={16} color={c.primary} />
          <Text style={[styles.tipsBtnText, { color: c.foreground }]}>
            Study techniques
          </Text>
          <Feather name="chevron-right" size={16} color={c.mutedForeground} />
        </Pressable>
        <Pressable
          onPress={() => router.push("/rewards")}
          style={[
            styles.tipsBtn,
            { backgroundColor: c.card, borderColor: c.border },
          ]}
        >
          <Feather name="gift" size={16} color={c.accent} />
          <Text style={[styles.tipsBtnText, { color: c.foreground }]}>
            Rewards shop
          </Text>
          <Feather name="chevron-right" size={16} color={c.mutedForeground} />
        </Pressable>
      </View>

      <Animated.View entering={FadeInDown.delay(160).duration(420)}>
        <Pressable
          onPress={() => router.push("/premium")}
          style={styles.premiumWrap}
        >
          <LinearGradient
            colors={["#F59E0B", "#EF4444", "#EC4899"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.premium}
          >
            <View style={styles.premiumIcon}>
              <Feather name="award" size={20} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.premiumTitle}>Go Pro</Text>
              <Text style={styles.premiumSub}>
                Unlimited AI · flashcards · photo solver
              </Text>
            </View>
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumBadgeText}>NEW</Text>
            </View>
          </LinearGradient>
        </Pressable>
      </Animated.View>

      <Pressable onPress={() => router.push("/study")} style={styles.heroWrap}>
        <LinearGradient
          colors={[c.primary, c.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.heroEyebrow}>1 Tap. 1 Study Session.</Text>
            <Text style={styles.heroTitle}>Start studying</Text>
            <Text style={styles.heroSub}>
              Pick a tool — quiz, notes, marker or solver.
            </Text>
          </View>
          <View style={styles.heroIcon}>
            <Feather name="play" size={22} color="#fff" />
          </View>
        </LinearGradient>
      </Pressable>

      <Text style={[styles.sectionTitle, { color: c.foreground }]}>
        Daily Quest
      </Text>
      <View
        style={[
          styles.questCard,
          { backgroundColor: c.card, borderColor: c.border },
        ]}
      >
        {quest?.tasks.map((t, idx) => {
          const done = t.current >= t.target;
          return (
            <View
              key={t.id}
              style={[
                styles.questRow,
                idx > 0 && { borderTopWidth: 1, borderTopColor: c.border },
              ]}
            >
              <View
                style={[
                  styles.checkbox,
                  {
                    backgroundColor: done ? c.success : "transparent",
                    borderColor: done ? c.success : c.border,
                  },
                ]}
              >
                {done && <Feather name="check" size={14} color="#fff" />}
              </View>
              <Text
                style={[
                  styles.questText,
                  {
                    color: done ? c.mutedForeground : c.foreground,
                    textDecorationLine: done ? "line-through" : "none",
                  },
                ]}
              >
                {t.label}
              </Text>
              <Text
                style={[
                  styles.questCount,
                  { color: done ? c.success : c.mutedForeground },
                ]}
              >
                {t.current}/{t.target}
              </Text>
            </View>
          );
        })}
      </View>

      <Text style={[styles.sectionTitle, { color: c.foreground }]}>
        Ask anything
      </Text>
      <View style={styles.askWrap}>
        <View
          style={[
            styles.askBar,
            { backgroundColor: c.card, borderColor: c.border },
          ]}
        >
          <Feather name="search" size={18} color={c.mutedForeground} />
          <TextInput
            value={askInput}
            onChangeText={setAskInput}
            placeholder="Type any SPM question…"
            placeholderTextColor={c.mutedForeground}
            style={[styles.askInput, { color: c.foreground }]}
            returnKeyType="send"
            onSubmitEditing={submitAsk}
          />
          <Pressable
            onPress={submitAsk}
            disabled={!askInput.trim()}
            style={[
              styles.askSend,
              {
                backgroundColor: askInput.trim() ? c.primary : c.muted,
              },
            ]}
          >
            <Feather
              name="arrow-up"
              size={18}
              color={askInput.trim() ? "#fff" : c.mutedForeground}
            />
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 18,
  },
  greet: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    letterSpacing: -0.4,
  },
  streakChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  streakText: { fontFamily: "Inter_700Bold", fontSize: 13 },
  section: { paddingHorizontal: 20, marginBottom: 14 },
  xpCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  xpRow: { flexDirection: "row", alignItems: "center" },
  xpLabel: { fontFamily: "Inter_500Medium", fontSize: 13, flex: 1 },
  xpValue: { fontFamily: "Inter_700Bold", fontSize: 16 },
  bar: { height: 10, borderRadius: 999, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 999 },
  xpHint: { fontFamily: "Inter_400Regular", fontSize: 12 },
  dualRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 18,
  },
  dualCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 8,
    margin: 4,
  },
  dualIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  dualLabel: { fontFamily: "Inter_500Medium", fontSize: 11, letterSpacing: 0.4 },
  dualValue: { fontFamily: "Inter_700Bold", fontSize: 17 },
  heroWrap: { paddingHorizontal: 20, marginBottom: 24 },
  hero: {
    borderRadius: 22,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 116,
  },
  heroEyebrow: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  heroTitle: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    marginBottom: 2,
  },
  heroSub: {
    color: "rgba(255,255,255,0.92)",
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 18,
  },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  questCard: {
    marginHorizontal: 20,
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 22,
  },
  questRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  questText: { fontFamily: "Inter_500Medium", fontSize: 14, flex: 1 },
  questCount: { fontFamily: "Inter_700Bold", fontSize: 12 },
  askWrap: { paddingHorizontal: 20, marginBottom: 8 },
  askBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  askInput: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    paddingVertical: 10,
  },
  askSend: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  reminder: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  reminderText: { flex: 1, fontFamily: "Inter_600SemiBold", fontSize: 13 },
  tipsRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 18,
  },
  tipsBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  tipsBtnText: {
    flex: 1,
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  premiumWrap: { paddingHorizontal: 20, marginBottom: 18 },
  premium: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
  },
  premiumIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  premiumTitle: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  premiumSub: {
    color: "rgba(255,255,255,0.92)",
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
  premiumBadge: {
    backgroundColor: "rgba(0,0,0,0.25)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  premiumBadgeText: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 0.6,
  },
});
