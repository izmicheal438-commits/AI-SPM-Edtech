const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;
const BASE_URL = DOMAIN ? `https://${DOMAIN}` : "";

export type SpmTask = "chat" | "quiz" | "notes" | "mark" | "exam" | "solve" | "flash";

export async function generateSpm(opts: {
  task: SpmTask;
  input: string;
  subject?: string;
  imageBase64?: string;
  imageMime?: string;
}): Promise<string> {
  const res = await fetch(`${BASE_URL}/api/ai/spm`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(opts),
  });
  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }
  const data = (await res.json()) as { text: string; cached: boolean };
  return data.text;
}
