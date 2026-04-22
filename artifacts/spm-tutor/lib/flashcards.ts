import { loadJSON, saveJSON, uid } from "@/lib/storage";

export type Card = {
  id: string;
  q: string;
  a: string;
  ef: number;
  reps: number;
  intervalDays: number;
  dueAt: number;
};

export type Deck = {
  id: string;
  topic: string;
  subject?: string;
  createdAt: number;
  cards: Card[];
};

const KEY = "spm:decks:v1";
const DAY = 24 * 60 * 60 * 1000;

export type Grade = 0 | 1 | 2 | 3;

export async function getDecks(): Promise<Deck[]> {
  return loadJSON<Deck[]>(KEY, []);
}

export async function saveDecks(decks: Deck[]): Promise<void> {
  await saveJSON(KEY, decks);
}

export async function createDeck(
  topic: string,
  subject: string | undefined,
  pairs: { q: string; a: string }[]
): Promise<Deck> {
  const now = Date.now();
  const deck: Deck = {
    id: uid(),
    topic,
    subject,
    createdAt: now,
    cards: pairs.map((p) => ({
      id: uid(),
      q: p.q,
      a: p.a,
      ef: 2.5,
      reps: 0,
      intervalDays: 0,
      dueAt: now,
    })),
  };
  const all = await getDecks();
  all.unshift(deck);
  await saveDecks(all);
  return deck;
}

export async function deleteDeck(id: string): Promise<void> {
  const all = await getDecks();
  await saveDecks(all.filter((d) => d.id !== id));
}

export function dueCards(deck: Deck, now = Date.now()): Card[] {
  return deck.cards.filter((c) => c.dueAt <= now);
}

// Lite SM-2: grade 0=Again, 1=Hard, 2=Good, 3=Easy
export function applyGrade(card: Card, grade: Grade): Card {
  const now = Date.now();
  let ef = card.ef;
  let reps = card.reps;
  let interval = card.intervalDays;

  if (grade === 0) {
    reps = 0;
    interval = 0;
    ef = Math.max(1.3, ef - 0.2);
  } else {
    reps += 1;
    if (grade === 1) {
      interval = Math.max(1, Math.round(interval * 1.2 || 1));
      ef = Math.max(1.3, ef - 0.05);
    } else if (grade === 2) {
      interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(interval * ef);
    } else {
      interval = reps === 1 ? 2 : reps === 2 ? 5 : Math.round(interval * ef * 1.3);
      ef = ef + 0.1;
    }
  }

  return {
    ...card,
    ef,
    reps,
    intervalDays: interval,
    dueAt: now + interval * DAY,
  };
}

export async function updateCard(deckId: string, updated: Card): Promise<void> {
  const all = await getDecks();
  const idx = all.findIndex((d) => d.id === deckId);
  if (idx < 0) return;
  all[idx] = {
    ...all[idx],
    cards: all[idx].cards.map((c) => (c.id === updated.id ? updated : c)),
  };
  await saveDecks(all);
}

export function parseFlashJSON(raw: string): { q: string; a: string }[] {
  let txt = raw.trim();
  // strip optional code fences
  txt = txt.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  // try direct parse, else extract first [...]
  let arr: unknown;
  try {
    arr = JSON.parse(txt);
  } catch {
    const m = txt.match(/\[[\s\S]*\]/);
    if (!m) return [];
    try {
      arr = JSON.parse(m[0]);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(arr)) return [];
  return arr
    .map((it) => {
      if (it && typeof it === "object") {
        const q = String((it as any).q ?? (it as any).question ?? "").trim();
        const a = String((it as any).a ?? (it as any).answer ?? "").trim();
        if (q && a) return { q, a };
      }
      return null;
    })
    .filter((x): x is { q: string; a: string } => x != null);
}
