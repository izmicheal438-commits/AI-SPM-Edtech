import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable as RNPressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";
import { ScreenHeader } from "@/components/ScreenHeader";
import { PrimaryButton } from "@/components/PrimaryButton";
import { SubjectPicker } from "@/components/SubjectPicker";
import { Pressable } from "@/components/Pressable";
import { generateSpm } from "@/lib/api";
import {
  applyGrade,
  createDeck,
  deleteDeck,
  dueCards,
  getDecks,
  parseFlashJSON,
  updateCard,
  type Card,
  type Deck,
  type Grade,
} from "@/lib/flashcards";
import { recordActivity } from "@/lib/gamification";

type View_ = "list" | "create" | "study";

export default function FlashScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const webBottom = Platform.OS === "web" ? 100 : 0;

  const [view, setView] = useState<View_>("list");
  const [decks, setDecks] = useState<Deck[]>([]);
  const [active, setActive] = useState<Deck | null>(null);

  // create
  const [subject, setSubject] = useState<string | null>(null);
  const [topic, setTopic] = useState("");
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState<string | null>(null);

  const refresh = async () => {
    const d = await getDecks();
    setDecks(d);
  };
  useEffect(() => {
    refresh();
  }, []);

  const handleCreate = async () => {
    if (!topic.trim() || creating) return;
    setCreating(true);
    setCreateErr(null);
    try {
      const raw = await generateSpm({
        task: "flash",
        input: topic.trim(),
        subject: subject ?? undefined,
      });
      const pairs = parseFlashJSON(raw);
      if (pairs.length === 0) {
        setCreateErr("Couldn't build a deck for that topic. Try rephrasing.");
        return;
      }
      const deck = await createDeck(topic.trim(), subject ?? undefined, pairs);
      void recordActivity("notes", 8);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setTopic("");
      setSubject(null);
      await refresh();
      setActive(deck);
      setView("study");
    } catch {
      setCreateErr("Couldn't generate. Check your connection and try again.");
    } finally {
      setCreating(false);
    }
  };

  const startStudy = (d: Deck) => {
    setActive(d);
    setView("study");
  };

  const handleDelete = async (id: string) => {
    await deleteDeck(id);
    await refresh();
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScreenHeader
        title="Flashcards"
        subtitle="Spaced-repetition decks for any topic"
        showBack
      />

      {view === "list" && (
        <ScrollView
          contentContainerStyle={{
            padding: 20,
            paddingBottom: insets.bottom + 40 + webBottom,
            gap: 14,
          }}
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            onPress={() => setView("create")}
            style={{ borderRadius: 18, overflow: "hidden" }}
          >
            <LinearGradient
              colors={[c.primary, c.accent]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.newBtn}
            >
              <View style={styles.newIcon}>
                <Feather name="plus" size={22} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.newTitle}>New deck</Text>
                <Text style={styles.newSub}>
                  AI builds 10 cards from any topic
                </Text>
              </View>
              <Feather name="arrow-right" size={20} color="#fff" />
            </LinearGradient>
          </Pressable>

          {decks.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: c.card, borderColor: c.border },
              ]}
            >
              <Feather name="layers" size={28} color={c.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: c.foreground }]}>
                No decks yet
              </Text>
              <Text style={[styles.emptyHint, { color: c.mutedForeground }]}>
                Tap "New deck" and pick any SPM topic — we'll generate
                spaced-repetition cards for you.
              </Text>
            </View>
          ) : (
            decks.map((d, i) => {
              const due = dueCards(d).length;
              return (
                <Animated.View
                  key={d.id}
                  entering={FadeInDown.delay(i * 50).duration(320)}
                >
                  <Pressable
                    onPress={() => startStudy(d)}
                    style={[
                      styles.deckCard,
                      { backgroundColor: c.card, borderColor: c.border },
                    ]}
                  >
                    <View
                      style={[
                        styles.deckIcon,
                        { backgroundColor: c.primary + "22" },
                      ]}
                    >
                      <Feather name="layers" size={18} color={c.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.deckTitle, { color: c.foreground }]}
                        numberOfLines={1}
                      >
                        {d.topic}
                      </Text>
                      <Text
                        style={[
                          styles.deckSub,
                          { color: c.mutedForeground },
                        ]}
                      >
                        {d.cards.length} cards
                        {d.subject ? ` · ${d.subject}` : ""}
                        {due > 0 ? ` · ${due} due` : " · all caught up"}
                      </Text>
                    </View>
                    {due > 0 && (
                      <View
                        style={[
                          styles.dueChip,
                          { backgroundColor: c.warning + "22" },
                        ]}
                      >
                        <Text
                          style={[styles.dueChipText, { color: c.warning }]}
                        >
                          {due}
                        </Text>
                      </View>
                    )}
                    <RNPressable
                      hitSlop={10}
                      onPress={() => handleDelete(d.id)}
                      style={{ padding: 4 }}
                    >
                      <Feather
                        name="trash-2"
                        size={16}
                        color={c.mutedForeground}
                      />
                    </RNPressable>
                  </Pressable>
                </Animated.View>
              );
            })
          )}
        </ScrollView>
      )}

      {view === "create" && (
        <ScrollView
          contentContainerStyle={{
            padding: 20,
            paddingBottom: insets.bottom + 40 + webBottom,
            gap: 16,
          }}
        >
          <View style={{ gap: 10 }}>
            <Text style={[styles.label, { color: c.foreground }]}>Subject</Text>
            <View style={{ marginHorizontal: -20 }}>
              <SubjectPicker selected={subject} onSelect={setSubject} />
            </View>
          </View>

          <View style={{ gap: 10 }}>
            <Text style={[styles.label, { color: c.foreground }]}>Topic</Text>
            <TextInput
              value={topic}
              onChangeText={setTopic}
              placeholder="e.g. Cell division, Trigonometry, Bab 5 Sejarah…"
              placeholderTextColor={c.mutedForeground}
              style={[
                styles.input,
                {
                  color: c.foreground,
                  backgroundColor: c.card,
                  borderColor: c.border,
                },
              ]}
            />
          </View>

          <PrimaryButton
            label={creating ? "Building deck…" : "Generate 10 cards"}
            onPress={handleCreate}
            loading={creating}
            disabled={!topic.trim() || creating}
            icon="layers"
          />
          {createErr && (
            <Text
              style={{
                color: "#EF4444",
                fontFamily: "Inter_500Medium",
                fontSize: 13,
              }}
            >
              {createErr}
            </Text>
          )}

          <Pressable
            onPress={() => setView("list")}
            style={[
              styles.secondaryBtn,
              { borderColor: c.border, backgroundColor: c.card },
            ]}
          >
            <Text style={{ color: c.foreground, fontFamily: "Inter_600SemiBold" }}>
              Cancel
            </Text>
          </Pressable>
        </ScrollView>
      )}

      {view === "study" && active && (
        <StudySession
          deck={active}
          onExit={async () => {
            await refresh();
            setActive(null);
            setView("list");
          }}
        />
      )}
    </View>
  );
}

function StudySession({
  deck,
  onExit,
}: {
  deck: Deck;
  onExit: () => void;
}) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const webBottom = Platform.OS === "web" ? 100 : 0;

  const [queue, setQueue] = useState<Card[]>(() => {
    const due = dueCards(deck);
    return due.length > 0 ? due : [...deck.cards];
  });
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  const flip = useSharedValue(0);
  useEffect(() => {
    flip.value = withTiming(revealed ? 1 : 0, {
      duration: 380,
      easing: Easing.out(Easing.cubic),
    });
  }, [revealed, flip]);

  const frontStyle = useAnimatedStyle(() => ({
    opacity: interpolate(flip.value, [0, 0.5, 1], [1, 0, 0]),
    transform: [{ rotateY: `${interpolate(flip.value, [0, 1], [0, 180])}deg` }],
  }));
  const backStyle = useAnimatedStyle(() => ({
    opacity: interpolate(flip.value, [0, 0.5, 1], [0, 0, 1]),
    transform: [{ rotateY: `${interpolate(flip.value, [0, 1], [180, 360])}deg` }],
  }));

  const card = queue[idx];

  const grade = async (g: Grade) => {
    if (!card) return;
    const updated = applyGrade(card, g);
    await updateCard(deck.id, updated);
    Haptics.impactAsync(
      g === 0
        ? Haptics.ImpactFeedbackStyle.Heavy
        : g === 3
        ? Haptics.ImpactFeedbackStyle.Light
        : Haptics.ImpactFeedbackStyle.Medium
    ).catch(() => {});
    setReviewed((n) => n + 1);
    if (idx + 1 >= queue.length) {
      setDone(true);
      void recordActivity("notes", 6);
    } else {
      setRevealed(false);
      setIdx((i) => i + 1);
    }
  };

  if (done) {
    return (
      <Animated.View
        entering={FadeIn.duration(300)}
        style={[styles.doneWrap, { paddingBottom: insets.bottom + webBottom }]}
      >
        <View style={[styles.doneIcon, { backgroundColor: c.success + "22" }]}>
          <Feather name="check-circle" size={42} color={c.success} />
        </View>
        <Text style={[styles.doneTitle, { color: c.foreground }]}>
          Session complete!
        </Text>
        <Text style={[styles.doneHint, { color: c.mutedForeground }]}>
          You reviewed {reviewed} card{reviewed === 1 ? "" : "s"}. Come back
          tomorrow for the next batch.
        </Text>
        <Pressable
          onPress={onExit}
          style={{ borderRadius: 14, overflow: "hidden", marginTop: 18 }}
        >
          <LinearGradient
            colors={[c.primary, c.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.doneBtn}
          >
            <Text style={styles.doneBtnText}>Back to decks</Text>
          </LinearGradient>
        </Pressable>
      </Animated.View>
    );
  }

  if (!card) {
    return (
      <View style={styles.doneWrap}>
        <ActivityIndicator color={c.primary} />
      </View>
    );
  }

  const progress = ((idx + (revealed ? 0.5 : 0)) / queue.length) * 100;

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
        <View style={[styles.progressBg, { backgroundColor: c.muted }]}>
          <View
            style={[
              styles.progressFill,
              { backgroundColor: c.primary, width: `${progress}%` },
            ]}
          />
        </View>
        <Text
          style={[styles.progressText, { color: c.mutedForeground }]}
        >
          Card {idx + 1} of {queue.length}
        </Text>
      </View>

      <View style={styles.cardWrap}>
        <RNPressable
          onPress={() => setRevealed((r) => !r)}
          style={{ flex: 1 }}
        >
          <View style={{ flex: 1 }}>
            <Animated.View
              style={[
                styles.flashCard,
                { backgroundColor: c.card, borderColor: c.border },
                frontStyle,
                StyleSheet.absoluteFillObject,
              ]}
            >
              <Text style={[styles.faceLabel, { color: c.mutedForeground }]}>
                QUESTION
              </Text>
              <Text style={[styles.faceText, { color: c.foreground }]}>
                {card.q}
              </Text>
              <Text style={[styles.tapHint, { color: c.mutedForeground }]}>
                Tap to reveal
              </Text>
            </Animated.View>
            <Animated.View
              style={[
                styles.flashCard,
                {
                  backgroundColor: c.card,
                  borderColor: c.primary,
                  borderWidth: 2,
                },
                backStyle,
                StyleSheet.absoluteFillObject,
              ]}
            >
              <Text style={[styles.faceLabel, { color: c.primary }]}>
                ANSWER
              </Text>
              <Text style={[styles.faceText, { color: c.foreground }]}>
                {card.a}
              </Text>
              <Text style={[styles.tapHint, { color: c.mutedForeground }]}>
                Rate your recall below
              </Text>
            </Animated.View>
          </View>
        </RNPressable>
      </View>

      <View
        style={[
          styles.gradeRow,
          { paddingBottom: insets.bottom + 16 + webBottom },
        ]}
      >
        {revealed ? (
          <>
            <GradeBtn label="Again" color="#EF4444" onPress={() => grade(0)} />
            <GradeBtn label="Hard" color="#F59E0B" onPress={() => grade(1)} />
            <GradeBtn label="Good" color="#10B981" onPress={() => grade(2)} />
            <GradeBtn label="Easy" color="#3B82F6" onPress={() => grade(3)} />
          </>
        ) : (
          <Pressable
            onPress={() => setRevealed(true)}
            style={{ flex: 1, borderRadius: 14, overflow: "hidden" }}
          >
            <LinearGradient
              colors={[c.primary, c.accent]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.revealBtn}
            >
              <Feather name="eye" size={18} color="#fff" />
              <Text style={styles.revealText}>Reveal answer</Text>
            </LinearGradient>
          </Pressable>
        )}
      </View>

      <Pressable
        onPress={onExit}
        style={[styles.exitBtn, { right: 20, top: 4 }]}
      >
        <Text style={{ color: c.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 12 }}>
          End session
        </Text>
      </Pressable>
    </View>
  );
}

function GradeBtn({
  label,
  color,
  onPress,
}: {
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.gradeBtn, { backgroundColor: color }]}
    >
      <Text style={styles.gradeText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
  },
  newIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  newTitle: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 },
  newSub: {
    color: "rgba(255,255,255,0.92)",
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
  emptyCard: {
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
    lineHeight: 18,
  },
  deckCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  deckIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  deckTitle: { fontFamily: "Inter_700Bold", fontSize: 15 },
  deckSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
  dueChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  dueChipText: { fontFamily: "Inter_700Bold", fontSize: 12 },
  label: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
  },
  secondaryBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
  },
  cardWrap: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  flashCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 22,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    backfaceVisibility: "hidden",
  },
  faceLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    letterSpacing: 1.2,
  },
  faceText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 20,
    textAlign: "center",
    lineHeight: 28,
  },
  tapHint: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    position: "absolute",
    bottom: 18,
  },
  progressBg: {
    height: 6,
    borderRadius: 999,
    overflow: "hidden",
    marginTop: 8,
  },
  progressFill: { height: "100%", borderRadius: 999 },
  progressText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
  },
  gradeRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  gradeBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  gradeText: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  revealBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  revealText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 15 },
  exitBtn: {
    position: "absolute",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  doneWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  doneIcon: {
    width: 84,
    height: 84,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  doneTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    textAlign: "center",
  },
  doneHint: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 320,
  },
  doneBtn: {
    paddingHorizontal: 26,
    paddingVertical: 14,
  },
  doneBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 15 },
});
