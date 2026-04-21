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
      return `${SYSTEM}\n\nSolve step by step (SPM format). Show only key steps and final answer.${subj}
Question: ${input}`;
    case "chat":
    default:
      return `${SYSTEM}\n\nStudent question:${subj} ${input}`;
  }
}

router.post("/ai/spm", async (req, res) => {
  const parsed = SpmGenerateBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request" });
  }
  const { task, input, subject } = parsed.data;

  const hash = crypto
    .createHash("sha256")
    .update(`${task}|${subject ?? ""}|${input.trim().toLowerCase()}`)
    .digest("hex");

  const cached = cache.get(hash);
  if (cached) {
    return res.json({ text: cached, cached: true });
  }

  try {
    const prompt = buildPrompt(task, input, subject);
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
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
