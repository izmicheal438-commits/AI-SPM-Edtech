import { loadJSON, saveJSON } from "./storage";
import { getStats } from "./gamification";
import type { ComponentProps } from "react";
import type { Feather } from "@expo/vector-icons";

type IconName = ComponentProps<typeof Feather>["name"];

const KEY_REWARDS = "spm:rewards:v1";
const KEY_REMIND = "spm:remind:v1";
const KEY_TUTORIAL = "spm:tutorial:v1";

export type Reward = {
  id: string;
  title: string;
  desc: string;
  cost: number;
  icon: IconName;
  premium?: boolean;
};

export const REWARDS: Reward[] = [
  {
    id: "streak_freeze",
    title: "Streak Freeze",
    desc: "Skip a day without losing your streak",
    cost: 50,
    icon: "shield",
  },
  {
    id: "avatar_border",
    title: "Gold Avatar Border",
    desc: "Cosmetic frame for your profile",
    cost: 100,
    icon: "user",
  },
  {
    id: "hint_token",
    title: "3 Hint Tokens",
    desc: "Reveal a hint inside Marker or Solver",
    cost: 150,
    icon: "help-circle",
  },
  {
    id: "theme_night",
    title: "Night Owl Theme",
    desc: "Dark theme variant unlocked",
    cost: 200,
    icon: "moon",
  },
  {
    id: "confetti",
    title: "Quiz Confetti",
    desc: "Celebration animation when you ace a quiz",
    cost: 300,
    icon: "star",
  },
  {
    id: "switcher",
    title: "Topic Quick Switcher",
    desc: "Faster topic jumping in chat",
    cost: 500,
    icon: "shuffle",
  },
  {
    id: "exam_pack",
    title: "Bonus Mock Exam Pack",
    desc: "5 extra past-year style papers",
    cost: 750,
    icon: "clipboard",
  },
  {
    id: "coach",
    title: "Personal Coach Badge",
    desc: "Display a coach badge on your profile",
    cost: 1000,
    icon: "award",
  },
  {
    id: "premium_day",
    title: "Premium 1-Day Pass",
    desc: "Unlock all premium features for 24h",
    cost: 1500,
    icon: "zap",
    premium: true,
  },
  {
    id: "premium_week",
    title: "Premium 1-Week Pass",
    desc: "Unlock all premium features for 7 days",
    cost: 2500,
    icon: "trending-up",
    premium: true,
  },
];

export type RewardState = {
  claimed: string[];
  spent: number;
};

export async function getRewardState(): Promise<RewardState> {
  return loadJSON<RewardState>(KEY_REWARDS, { claimed: [], spent: 0 });
}

export async function availableXP(): Promise<number> {
  const stats = await getStats();
  const state = await getRewardState();
  return Math.max(0, stats.xp - state.spent);
}

export type ClaimResult =
  | { ok: true; remaining: number }
  | { ok: false; reason: "not_enough" | "already_claimed" };

export async function claimReward(id: string): Promise<ClaimResult> {
  const reward = REWARDS.find((r) => r.id === id);
  if (!reward) return { ok: false, reason: "already_claimed" };
  const state = await getRewardState();
  if (state.claimed.includes(id))
    return { ok: false, reason: "already_claimed" };
  const left = await availableXP();
  if (left < reward.cost) return { ok: false, reason: "not_enough" };
  const next: RewardState = {
    claimed: [...state.claimed, id],
    spent: state.spent + reward.cost,
  };
  await saveJSON(KEY_REWARDS, next);
  return { ok: true, remaining: left - reward.cost };
}

export type Reminder = {
  enabled: boolean;
  time: string;
  lastShown: string | null;
};

export async function getReminder(): Promise<Reminder> {
  return loadJSON<Reminder>(KEY_REMIND, {
    enabled: false,
    time: "19:00",
    lastShown: null,
  });
}

export async function setReminder(r: Partial<Reminder>): Promise<Reminder> {
  const current = await getReminder();
  const next = { ...current, ...r };
  await saveJSON(KEY_REMIND, next);
  return next;
}

export async function shouldShowReminder(): Promise<boolean> {
  const r = await getReminder();
  if (!r.enabled) return false;
  const today = new Date().toISOString().slice(0, 10);
  if (r.lastShown === today) return false;
  const [h, m] = r.time.split(":").map((n) => parseInt(n, 10));
  const now = new Date();
  if (now.getHours() < h || (now.getHours() === h && now.getMinutes() < m))
    return false;
  return true;
}

export async function dismissReminder(): Promise<void> {
  await setReminder({ lastShown: new Date().toISOString().slice(0, 10) });
}

export async function isTutorialDone(): Promise<boolean> {
  return loadJSON<boolean>(KEY_TUTORIAL, false);
}

export async function markTutorialDone(): Promise<void> {
  await saveJSON(KEY_TUTORIAL, true);
}

export async function resetTutorial(): Promise<void> {
  await saveJSON(KEY_TUTORIAL, false);
}
