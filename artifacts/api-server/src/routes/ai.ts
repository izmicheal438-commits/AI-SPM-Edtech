import { Router, type IRouter } from "express";
import { ai } from "@workspace/integrations-gemini-ai";
import { SpmGenerateBody } from "@workspace/api-zod";
import crypto from "node:crypto";

const router: IRouter = Router();

const cache = new Map<string, string>();

const SYSTEM = `You are an elite Malaysian SPM tutor.
Rules:
- Be concise. Use bullet points. Max 10 short lines unless asked otherwise.
- Focus on exam-relevant answers (Form 4 & Form 5 syllabus).
- No filler, no greetings, no repetition.
- Use plain text. No markdown headers (#). Bullets with "- ".
- If a math/science question, show only key steps and final answer.`;

function buildPrompt(task: string, input: string, subject?: string): string {
  const subj = subject ? ` Subject: ${subject}.` : "";
  switch (task) {
    case "quiz":
      return `${SYSTEM}\n\nGenerate exactly 5 SPM-style quiz questions on the topic below.${subj}
Format each as:
Q1. <question>
A. <option>
B. <option>
C. <option>
D. <option>
Answer: <letter>
Topic: ${input}`;
    case "notes":
      return `${SYSTEM}\n\nWrite ultra-concise SPM revision notes.${subj}
- Max 8 bullet points
- Keywords only
- Include 1 worked example if relevant
Topic: ${input}`;
    case "mark":
      return `${SYSTEM}\n\nMark this SPM answer.${subj}
Return:
Score: X/10
Strengths: <bullets>
Mistakes: <bullets>
Improved answer: <2-4 lines>
Student answer:
${input}`;
    case "exam":
      return `${SYSTEM}\n\nGenerate a mini SPM exam paper.${subj}
- 5 structured questions (mix of short and long)
- Include marks per question [X marks]
- After all questions, add "--- MARKING SCHEME ---" with concise model answers
Topic: ${input}`;
    case "solve":
      return `${SYSTEM}\n\nSolve step by step (SPM format). If an image is attached, read the question from the image (it may contain handwriting, math symbols, diagrams, or printed text). Show only key steps and the final answer. If multiple questions appear in the image, solve each.${subj}
Question: ${input || "(see attached image)"}`;
    case "flash":
      return `You are an elite Malaysian SPM tutor. Generate exactly 10 flashcards for spaced-repetition study on the topic below.${subj}
Return ONLY a valid JSON array, no prose, no markdown fences. Each item: {"q":"<short question, max 15 words>","a":"<concise answer, max 25 words>"}.
Make Q short and recall-style (definitions, formulas, key facts). Avoid duplicates.
Topic: ${input}`;
    case "chat":
    default:
      return `${SYSTEM}\n\nStudent question:${subj} ${input}`;
  }
}

function trySolveLocal(input: string): string | null {
  const cleaned = input
    .trim()
    .replace(/[?]/g, "")
    .replace(/^(solve|evaluate|what\s+is|calculate|compute)\s+/i, "")
    .trim();
  if (!cleaned || cleaned.length > 100) return null;
  if (!/^[\d+\-*/().\s^]+$/.test(cleaned)) return null;
  const expr = cleaned.replace(/\^/g, "**");
  try {
    const result = Function(`"use strict"; return (${expr});`)();
    if (typeof result !== "number" || !isFinite(result)) return null;
    const pretty = Number.isInteger(result)
      ? String(result)
      : result.toFixed(4).replace(/\.?0+$/, "");
    return `- Expression: ${cleaned}\n- Answer: ${pretty}`;
  } catch {
    return null;
  }
}

router.post("/ai/spm", async (req, res) => {
  const parsed = SpmGenerateBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request" });
  }
  const { task, input, subject } = parsed.data;
  const imageBase64 =
    typeof (req.body as Record<string, unknown>).imageBase64 === "string"
      ? ((req.body as Record<string, unknown>).imageBase64 as string)
      : undefined;
  const imageMime =
    typeof (req.body as Record<string, unknown>).imageMime === "string"
      ? ((req.body as Record<string, unknown>).imageMime as string)
      : "image/jpeg";

  const hash = crypto
    .createHash("sha256")
    .update(
      `${task}|${subject ?? ""}|${input.trim().toLowerCase()}|${
        imageBase64 ? imageBase64.slice(0, 64) : ""
      }`
    )
    .digest("hex");

  const cached = cache.get(hash);
  if (cached) {
    return res.json({ text: cached, cached: true });
  }

  if (task === "solve" && !imageBase64) {
    const local = trySolveLocal(input);
    if (local) {
      cache.set(hash, local);
      return res.json({ text: local, cached: false, local: true });
    }
  }

  try {
    const prompt = buildPrompt(task, input, subject);
    const parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [{ text: prompt }];
    if (imageBase64) {
      parts.push({
        inlineData: { mimeType: imageMime, data: imageBase64 },
      });
    }
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts }],
      config: { maxOutputTokens: 8192 },
    });
    const text = (response.text ?? "").trim();
    if (text) cache.set(hash, text);
    return res.json({ text, cached: false });
  } catch (err) {
    req.log.error({ err }, "Gemini error");
    return res.status(500).json({ error: "AI service error" });
  }
});

export default router;
