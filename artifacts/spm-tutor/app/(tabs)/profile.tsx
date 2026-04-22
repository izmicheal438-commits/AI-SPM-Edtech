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
import { ScreenHeader } from "@/components/ScreenHeader";
import { Pressable } from "@/components/Pressable";
import {
  ACHIEVEMENTS,
  getExamDate,
  getStats,
  getUnlocked,
  levelFromXP,
  setExamDate,
  type Stats,
} from "@/lib/gamification";
import { loadJSON, saveJSON } from "@/lib/storage";
import {
  availableXP,
  getReminder,
  resetTutorial,
  setReminder,
  type Reminder,
} from "@/lib/rewards";
import { scheduleDailyReminder, cancelDailyReminder } from "@/lib/alarm";
import { useAuth } from "@/lib/auth";

type Saved = {
  id: string;
  task: string;
  topic: string;
  output: string;
  createdAt: number;
};

const SAVED_KEY = "spm:saved:v1";

export default function ProfileScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<Stats | null>(null);
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const [examDate, setDate] = useState<string | null>(null);
  const [examInput, setExamInput] = useState("");
  const [saved, setSaved] = useState<Saved[]>([]);
  const [openSaved, setOpenSaved] = useState<string | null>(null);
  const [available, setAvailable] = useState(0);
  const [reminder, setRem] = useState<Reminder | null>(null);
  const [reminderTime, setReminderTime] = useState("19:00");
  const { user, isLoading: authLoading, isAuthenticated, login, logout } = useAuth();

  useFocusEffect(
    useCallback(() => {
      Promise.all([
        getStats(),
        getUnlocked(),
        getExamDate(),
        loadJSON<Saved[]>(SAVED_KEY, []),
        availableXP(),
        getReminder(),
      ]).then(([s, u, d, sv, ax, r]) => {
        setStats(s);
        setUnlocked(u);
        setDate(d);
        setExamInput(d ?? "");
        setSaved([...sv].sort((a, b) => b.createdAt - a.createdAt));
        setAvailable(ax);
        setRem(r);
        setReminderTime(r.time);
      });
    }, [])
  );

  const toggleReminder = async () => {
    const enabled = !(reminder?.enabled ?? false);
    const next = await setReminder({ enabled });
    setRem(next);
    if (enabled) {
      await scheduleDailyReminder(next.time);
    } else {
      await cancelDailyReminder();
    }
  };
  const saveReminderTime = async () => {
    if (!/^\d{2}:\d{2}$/.test(reminderTime)) return;
    const next = await setReminder({ time: reminderTime, lastShown: null });
    setRem(next);
    if (next.enabled) {
      await scheduleDailyReminder(next.time);
    }
  };
  const replayTutorial = async () => {
    await resetTutorial();
    router.replace("/onboarding");
  };

  const xp = stats?.xp ?? 0;
  const lvl = levelFromXP(xp);
  const isPremium = false;

  const saveExam = async () => {
    const v = examInput.trim();
    if (v && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
      await setExamDate(v);
      setDate(v);
    } else if (!v) {
      await setExamDate(null);
      setDate(null);
    }
  };

  const removeSaved = async (id: string) => {
    const next = saved.filter((s) => s.id !== id);
    setSaved(next);
    await saveJSON(SAVED_KEY, next);
  };

  const webBottom = Platform.OS === "web" ? 100 : 0;
  const unlockedSet = new Set(unlocked);

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScreenHeader title="Profile" subtitle="Your stats & achievements" />
      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 80 + webBottom,
          gap: 18,
        }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={[c.primary, c.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{lvl.level}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroLevel}>Level {lvl.level}</Text>
            <Text style={styles.heroXP}>{xp} XP total</Text>
            <View style={styles.heroBar}>
              <View
                style={[
                  styles.heroBarFill,
                  { width: `${(lvl.into / lvl.need) * 100}%` },
                ]}
              />
            </View>
            <Text style={styles.heroNext}>
              {lvl.need - lvl.into} XP to next level
            </Text>
          </View>
        </LinearGradient>

        <View
          style={[
            styles.card,
            { backgroundColor: c.card, borderColor: c.border },
          ]}
        >
          <View style={styles.cardHead}>
            <Feather
              name={isAuthenticated ? "user-check" : "user"}
              size={16}
              color={isAuthenticated ? c.success : c.primary}
            />
            <Text style={[styles.cardTitle, { color: c.foreground }]}>
              {isAuthenticated ? "Signed in" : "Save your progress"}
            </Text>
          </View>
          {authLoading ? (
            <Text style={[styles.cardHint, { color: c.mutedForeground }]}>
              Checking...
            </Text>
          ) : isAuthenticated ? (
            <>
              <Text style={[styles.cardHint, { color: c.mutedForeground }]}>
                {user?.email ||
                  [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
                  "Account connected"}
              </Text>
              <Pressable
                onPress={logout}
                style={[
                  styles.dateBtn,
                  { backgroundColor: c.muted, alignSelf: "flex-start" },
                ]}
              >
                <Text
                  style={[styles.dateBtnText, { color: c.foreground }]}
                >
                  Log out
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={[styles.cardHint, { color: c.mutedForeground }]}>
                Sign in to back up XP, streaks and quests across devices.
              </Text>
              <Pressable
                onPress={login}
                style={[
                  styles.dateBtn,
                  { backgroundColor: c.primary, alignSelf: "flex-start" },
                ]}
              >
                <Text style={styles.dateBtnText}>Sign in / Sign up</Text>
              </Pressable>
            </>
          )}
        </View>

        <View style={styles.statRow}>
          <Stat color={c} label="Streak" value={stats?.streak ?? 0} icon="zap" />
          <Stat
            color={c}
            label="Sessions"
            value={stats?.totalSessions ?? 0}
            icon="check-circle"
          />
          <Stat
            color={c}
            label="Achievements"
            value={unlocked.length}
            icon="award"
          />
        </View>

        <Pressable
          onPress={() => router.push("/premium")}
          style={{ borderRadius: 16, overflow: "hidden" }}
        >
          <LinearGradient
            colors={["#F59E0B", "#EF4444", "#EC4899"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              padding: 14,
            }}
          >
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(255,255,255,0.22)",
              }}
            >
              <Feather name="award" size={18} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 15 }}>
                Upgrade to Pro
              </Text>
              <Text style={{ color: "rgba(255,255,255,0.92)", fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 }}>
                Unlock unlimited AI, flashcards & more
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color="#fff" />
          </LinearGradient>
        </Pressable>

        <Pressable
          onPress={() => router.push("/rewards")}
          style={[
            styles.card,
            { backgroundColor: c.card, borderColor: c.border, flexDirection: "row", alignItems: "center", gap: 12 },
          ]}
        >
          <View style={[styles.iconRound, { backgroundColor: c.accent + "22" }]}>
            <Feather name="gift" size={18} color={c.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: c.foreground }]}>
              Rewards Shop
            </Text>
            <Text style={[styles.cardHint, { color: c.mutedForeground }]}>
              {available} XP available · spend it on perks
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={c.mutedForeground} />
        </Pressable>

        <View
          style={[
            styles.card,
            { backgroundColor: c.card, borderColor: c.border },
          ]}
        >
          <View style={styles.cardHead}>
            <Feather name="bell" size={16} color={c.primary} />
            <Text style={[styles.cardTitle, { color: c.foreground }]}>
              Daily Study Reminder
            </Text>
            <Pressable
              onPress={toggleReminder}
              style={[
                styles.toggle,
                {
                  backgroundColor: reminder?.enabled ? c.success : c.muted,
                },
              ]}
            >
              <View
                style={[
                  styles.toggleKnob,
                  {
                    transform: [
                      { translateX: reminder?.enabled ? 18 : 0 },
                    ],
                  },
                ]}
              />
            </Pressable>
          </View>
          <Text style={[styles.cardHint, { color: c.mutedForeground }]}>
            We'll show a banner on Home at this time. Format: HH:MM (24h).
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TextInput
              value={reminderTime}
              onChangeText={setReminderTime}
              placeholder="19:00"
              placeholderTextColor={c.mutedForeground}
              style={[
                styles.dateInput,
                {
                  color: c.foreground,
                  backgroundColor: c.background,
                  borderColor: c.border,
                },
              ]}
            />
            <Pressable
              onPress={saveReminderTime}
              style={[styles.dateBtn, { backgroundColor: c.primary }]}
            >
              <Text style={styles.dateBtnText}>Save</Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={() => router.push("/study-tips")}
          style={[
            styles.card,
            { backgroundColor: c.card, borderColor: c.border, flexDirection: "row", alignItems: "center", gap: 12 },
          ]}
        >
          <View style={[styles.iconRound, { backgroundColor: c.primary + "22" }]}>
            <Feather name="book" size={18} color={c.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: c.foreground }]}>
              Study Techniques
            </Text>
            <Text style={[styles.cardHint, { color: c.mutedForeground }]}>
              Pomodoro, Active Recall, Feynman & more
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={c.mutedForeground} />
        </Pressable>

        <Pressable
          onPress={replayTutorial}
          style={[
            styles.card,
            { backgroundColor: c.card, borderColor: c.border, flexDirection: "row", alignItems: "center", gap: 12 },
          ]}
        >
          <View style={[styles.iconRound, { backgroundColor: c.muted }]}>
            <Feather name="play-circle" size={18} color={c.foreground} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: c.foreground }]}>
              Replay Tutorial
            </Text>
            <Text style={[styles.cardHint, { color: c.mutedForeground }]}>
              See what each feature does again
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={c.mutedForeground} />
        </Pressable>

        <View
          style={[
            styles.card,
            { backgroundColor: c.card, borderColor: c.border },
          ]}
        >
          <View style={styles.cardHead}>
            <Feather name="calendar" size={16} color={c.primary} />
            <Text style={[styles.cardTitle, { color: c.foreground }]}>
              SPM Exam Date
            </Text>
          </View>
          <Text style={[styles.cardHint, { color: c.mutedForeground }]}>
            Format: YYYY-MM-DD
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TextInput
              value={examInput}
              onChangeText={setExamInput}
              placeholder="2026-11-04"
              placeholderTextColor={c.mutedForeground}
              autoCapitalize="none"
              style={[
                styles.dateInput,
                {
                  color: c.foreground,
                  backgroundColor: c.background,
                  borderColor: c.border,
                },
              ]}
            />
            <Pressable
              onPress={saveExam}
              style={[styles.dateBtn, { backgroundColor: c.primary }]}
            >
              <Text style={styles.dateBtnText}>Save</Text>
            </Pressable>
          </View>
          {examDate && (
            <Text style={[styles.cardHint, { color: c.success }]}>
              Saved: {examDate}
            </Text>
          )}
        </View>

        <View>
          <Text style={[styles.section, { color: c.foreground }]}>
            Achievements
          </Text>
          <View style={styles.achGrid}>
            {ACHIEVEMENTS.map((a) => {
              const got = unlockedSet.has(a.id);
              return (
                <View
                  key={a.id}
                  style={[
                    styles.achCard,
                    {
                      backgroundColor: c.card,
                      borderColor: got ? c.primary : c.border,
                      opacity: got ? 1 : 0.55,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.achIcon,
                      {
                        backgroundColor: got ? c.primary + "22" : c.muted,
                      },
                    ]}
                  >
                    <Feather
                      name={a.icon}
                      size={18}
                      color={got ? c.primary : c.mutedForeground}
                    />
                  </View>
                  <Text
                    style={[styles.achTitle, { color: c.foreground }]}
                    numberOfLines={1}
                  >
                    {a.title}
                  </Text>
                  <Text
                    style={[styles.achDesc, { color: c.mutedForeground }]}
                    numberOfLines={2}
                  >
                    {a.desc}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: c.card,
              borderColor: isPremium ? c.primary : c.border,
            },
          ]}
        >
          <View style={styles.cardHead}>
            <Feather name="star" size={16} color={c.accent} />
            <Text style={[styles.cardTitle, { color: c.foreground }]}>
              Premium · RM5/month
            </Text>
          </View>
          <Text style={[styles.cardHint, { color: c.mutedForeground }]}>
            Unlock exam simulation, full AI brain, and unlimited marking.
          </Text>
          <Pressable
            style={[styles.premiumBtn, { backgroundColor: c.primary }]}
          >
            <Text style={styles.dateBtnText}>
              {isPremium ? "Active" : "Coming soon"}
            </Text>
          </Pressable>
        </View>

        <View>
          <Text style={[styles.section, { color: c.foreground }]}>
            Saved library
          </Text>
          {saved.length === 0 ? (
            <View
              style={[
                styles.card,
                { backgroundColor: c.card, borderColor: c.border },
              ]}
            >
              <Text style={[styles.cardHint, { color: c.mutedForeground }]}>
                Nothing saved yet — generate notes or quizzes and tap Save.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {saved.map((s) => {
                const isOpen = openSaved === s.id;
                return (
                  <View
                    key={s.id}
                    style={[
                      styles.savedCard,
                      { backgroundColor: c.card, borderColor: c.border },
                    ]}
                  >
                    <Pressable
                      haptic={false}
                      onPress={() => setOpenSaved(isOpen ? null : s.id)}
                      style={styles.savedHead}
                    >
                      <View
                        style={[
                          styles.savedIcon,
                          { backgroundColor: c.primary + "22" },
                        ]}
                      >
                        <Feather
                          name="bookmark"
                          size={14}
                          color={c.primary}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.savedTitle,
                            { color: c.foreground },
                          ]}
                          numberOfLines={1}
                        >
                          {s.topic}
                        </Text>
                        <Text
                          style={[
                            styles.savedMeta,
                            { color: c.mutedForeground },
                          ]}
                          numberOfLines={1}
                        >
                          {s.task} · {new Date(s.createdAt).toLocaleDateString()}
                        </Text>
                      </View>
                      <Feather
                        name={isOpen ? "chevron-up" : "chevron-down"}
                        size={16}
                        color={c.mutedForeground}
                      />
                    </Pressable>
                    {isOpen && (
                      <View
                        style={[
                          styles.savedBody,
                          { borderTopColor: c.border },
                        ]}
                      >
                        <Text
                          selectable
                          style={[styles.savedText, { color: c.foreground }]}
                        >
                          {s.output}
                        </Text>
                        <Pressable
                          onPress={() => removeSaved(s.id)}
                          style={[
                            styles.deleteBtn,
                            { backgroundColor: c.destructive + "18" },
                          ]}
                        >
                          <Feather
                            name="trash-2"
                            size={13}
                            color={c.destructive}
                          />
                          <Text
                            style={[
                              styles.deleteText,
                              { color: c.destructive },
                            ]}
                          >
                            Delete
                          </Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Stat({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ComponentProps<typeof Feather>["name"];
  color: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={[
        styles.statBox,
        { backgroundColor: color.card, borderColor: color.border },
      ]}
    >
      <Feather name={icon} size={16} color={color.primary} />
      <Text style={[styles.statValue, { color: color.foreground }]}>
        {value}
      </Text>
      <Text style={[styles.statLabel, { color: color.mutedForeground }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: 22,
    padding: 18,
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.5)",
  },
  avatarText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 26 },
  heroLevel: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 20 },
  heroXP: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    marginBottom: 8,
  },
  heroBar: {
    height: 8,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 999,
    overflow: "hidden",
  },
  heroBarFill: { height: "100%", backgroundColor: "#fff" },
  heroNext: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 6,
  },
  statRow: { flexDirection: "row", gap: 10 },
  statBox: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
    gap: 4,
  },
  statValue: { fontFamily: "Inter_700Bold", fontSize: 20 },
  statLabel: { fontFamily: "Inter_500Medium", fontSize: 11 },
  card: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 10 },
  cardHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { fontFamily: "Inter_700Bold", fontSize: 14 },
  cardHint: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 17 },
  dateInput: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  dateBtn: {
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  dateBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 13 },
  premiumBtn: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 4,
  },
  section: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    marginBottom: 10,
  },
  achGrid: { flexDirection: "row", flexWrap: "wrap", gap: 0 },
  achCard: {
    width: "48%",
    margin: "1%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 6,
    minHeight: 120,
  },
  achIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  achTitle: { fontFamily: "Inter_700Bold", fontSize: 13 },
  achDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    lineHeight: 15,
  },
  savedCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  savedHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
  },
  savedIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  savedTitle: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  savedMeta: { fontFamily: "Inter_400Regular", fontSize: 11, marginTop: 2 },
  savedBody: { padding: 14, borderTopWidth: 1, gap: 10 },
  savedText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 20,
  },
  deleteBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
  },
  deleteText: { fontFamily: "Inter_700Bold", fontSize: 12 },
  iconRound: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  toggle: {
    width: 40,
    height: 22,
    borderRadius: 999,
    padding: 2,
    justifyContent: "center",
  },
  toggleKnob: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#fff",
  },
});
