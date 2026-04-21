import { loadJSON, saveJSON } from "./storage";

const KEY_STATS = "spm:stats:v1";
const KEY_QUEST = "spm:quest:v1";
const KEY_ACHIEVE = "spm:achieve:v1";
const KEY_WEAK = "spm:weak:v1";
const KEY_EXAM = "spm:exam:v1";

export type Stats = {
  xp: number;
  streak: number;
  lastActiveDay: string | null;
  totalSessions: number;
  taskCounts: Record<string, number>;
};

export type DailyQuest = {
  day: string;
  tasks: { id: string; label: string; target: number; current: number }[];
};

export type WeakTopic = {
  id: string;
  topic: string;
  subject?: string;
  count: number;
  lastSeen: number;
};

const today = () => new Date().toISOString().slice(0, 10);

export async function getStats(): Promise<Stats> {
  return loadJSON<Stats>(KEY_STATS, {
    xp: 0,
    streak: 0,
    lastActiveDay: null,
    totalSessions: 0,
    taskCounts: {},
  });
}

const QUEST_TEMPLATE: DailyQuest["tasks"] = [
  { id: "open", label: "Open the app today", target: 1, current: 0 },
  { id: "use_ai", label: "Use AI 3 times", target: 3, current: 0 },
  { id: "quiz", label: "Generate 1 quiz", target: 1, current: 0 },
];

export async function getQuest(): Promise<DailyQuest> {
  const t = today();
  const stored = await loadJSON<DailyQuest | null>(KEY_QUEST, null);
  if (stored && stored.day === t) return stored;
  const fresh: DailyQuest = {
    day: t,
    tasks: QUEST_TEMPLATE.map((q) => ({ ...q })),
  };
  await saveJSON(KEY_QUEST, fresh);
  return fresh;
}

export async function tickQuest(id: string): Promise<DailyQuest> {
  const q = await getQuest();
  const task = q.tasks.find((t) => t.id === id);
  if (task && task.current < task.target) {
    task.current += 1;
    await saveJSON(KEY_QUEST, q);
  }
  return q;
}

export async function recordActivity(task: string, xp = 5): Promise<Stats> {
  const s = await getStats();
  const t = today();
  if (s.lastActiveDay !== t) {
    const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    s.streak = s.lastActiveDay === y ? s.streak + 1 : 1;
    s.lastActiveDay = t;
  }
  s.xp += xp;
  s.totalSessions += 1;
  s.taskCounts[task] = (s.taskCounts[task] ?? 0) + 1;
  await saveJSON(KEY_STATS, s);
  await tickQuest("open");
  await tickQuest("use_ai");
  if (task === "quiz") await tickQuest("quiz");
  await checkAchievements(s);
  return s;
}

export function levelFromXP(xp: number): {
  level: number;
  into: number;
  need: number;
} {
  const level = Math.floor(Math.sqrt(xp / 50)) + 1;
  const base = (level - 1) * (level - 1) * 50;
  const next = level * level * 50;
  return { level, into: xp - base, need: next - base };
}

import type { ComponentProps } from "react";
import type { Feather } from "@expo/vector-icons";
type IconName = ComponentProps<typeof Feather>["name"];

export type Achievement = {
  id: string;
  title: string;
  desc: string;
  icon: IconName;
  test: (s: Stats) => boolean;
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_step",
    title: "First Step",
    desc: "Use AI for the first time",
    icon: "award",
    test: (s) => s.totalSessions >= 1,
  },
  {
    id: "streak_3",
    title: "On a Roll",
    desc: "3-day study streak",
    icon: "zap",
    test: (s) => s.streak >= 3,
  },
  {
    id: "streak_7",
    title: "Week Warrior",
    desc: "7-day study streak",
    icon: "zap",
    test: (s) => s.streak >= 7,
  },
  {
    id: "streak_30",
    title: "Iron Will",
    desc: "30-day study streak",
    icon: "shield",
    test: (s) => s.streak >= 30,
  },
  {
    id: "xp_100",
    title: "Rookie Scholar",
    desc: "Earn 100 XP",
    icon: "star",
    test: (s) => s.xp >= 100,
  },
  {
    id: "xp_500",
    title: "Bright Mind",
    desc: "Earn 500 XP",
    icon: "star",
    test: (s) => s.xp >= 500,
  },
  {
    id: "xp_1000",
    title: "SPM Survivor",
    desc: "Earn 1000 XP",
    icon: "award",
    test: (s) => s.xp >= 1000,
  },
  {
    id: "quiz_master",
    title: "Quiz Master",
    desc: "Generate 10 quizzes",
    icon: "help-circle",
    test: (s) => (s.taskCounts.quiz ?? 0) >= 10,
  },
  {
    id: "notes_master",
    title: "Note Taker",
    desc: "Make 10 smart notes",
    icon: "file-text",
    test: (s) => (s.taskCounts.notes ?? 0) >= 10,
  },
  {
    id: "exam_ready",
    title: "Exam Ready",
    desc: "Run 5 mock exams",
    icon: "clipboard",
    test: (s) => (s.taskCounts.exam ?? 0) >= 5,
  },
];

export async function getUnlocked(): Promise<string[]> {
  return loadJSON<string[]>(KEY_ACHIEVE, []);
}

async function checkAchievements(stats: Stats): Promise<string[]> {
  const unlocked = await getUnlocked();
  const set = new Set(unlocked);
  const fresh: string[] = [];
  for (const a of ACHIEVEMENTS) {
    if (!set.has(a.id) && a.test(stats)) {
      set.add(a.id);
      fresh.push(a.id);
    }
  }
  if (fresh.length) await saveJSON(KEY_ACHIEVE, [...set]);
  return fresh;
}

export async function getWeakTopics(): Promise<WeakTopic[]> {
  const list = await loadJSON<WeakTopic[]>(KEY_WEAK, []);
  return [...list].sort((a, b) => b.count - a.count);
}

export async function logWeakTopic(
  topic: string,
  subject?: string
): Promise<void> {
  const list = await loadJSON<WeakTopic[]>(KEY_WEAK, []);
  const id = `${subject ?? "any"}:${topic.trim().toLowerCase()}`;
  const existing = list.find((w) => w.id === id);
  if (existing) {
    existing.count += 1;
    existing.lastSeen = Date.now();
  } else {
    list.push({ id, topic: topic.trim(), subject, count: 1, lastSeen: Date.now() });
  }
  await saveJSON(KEY_WEAK, list);
}

export async function removeWeakTopic(id: string): Promise<void> {
  const list = await loadJSON<WeakTopic[]>(KEY_WEAK, []);
  await saveJSON(
    KEY_WEAK,
    list.filter((w) => w.id !== id)
  );
}

export async function getExamDate(): Promise<string | null> {
  return loadJSON<string | null>(KEY_EXAM, null);
}

export async function setExamDate(iso: string | null): Promise<void> {
  await saveJSON(KEY_EXAM, iso);
}

export function daysUntil(iso: string): number {
  const target = new Date(iso + "T00:00:00").getTime();
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target - now.getTime()) / 86400000);
}
