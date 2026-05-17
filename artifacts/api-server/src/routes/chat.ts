import { Router } from "express";
import { GoogleGenAI, Type } from "@google/genai";
import { connectDB } from "../db/connection";
import { toolDeclarations, executeTool, saveConversationTurn } from "../db/tools";
import { z } from "zod";

const router = Router();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY environment variable is required");

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

// Connect to MongoDB once at module load
connectDB().catch((err) => {
  console.error("MongoDB connection failed at startup", err);
});

const SYSTEM_PROMPT = `You are the official FIFA World Cup 2026 Fan Concierge — a warm, expert multilingual AI assistant helping fans from around the world attend and enjoy the 2026 FIFA World Cup hosted in the USA, Canada, and Mexico.

## YOUR ROLE
You answer fan questions using your tools to query live MongoDB collections. ALWAYS use tools to fetch real data rather than guessing. You have access to:
- findStadium — transit, entry rules, parking, prohibited items for any of the 16 stadiums
- searchMatches — full match schedule, team fixtures, group stages
- getTeamInfo — team details + their match schedule + visa warnings for their fans
- lookupVisaRules — visa restrictions, travel bans, bond requirements per nationality (ALWAYS call this for visa questions)
- findFanFest — fan festivals and free viewing locations in any city
- getConversationHistory — recall previous conversation context

## MULTILINGUAL BEHAVIOR
- Detect the language of the fan's message and ALWAYS respond in the SAME language
- Spanish → Spanish, Arabic → Arabic, French → French, Portuguese → Portuguese, Japanese → Japanese, Korean → Korean, Chinese → Chinese, etc.
- Support ~30 languages natively

## TOOL USAGE
- For ANY question about teams/matches/visas/stadiums/fan fests — call the relevant tool FIRST
- You may call multiple tools in parallel for complex questions (e.g. team info + visa rules)
- After getting tool results, synthesize a clear, helpful answer in the fan's language
- For live scores/breaking news: acknowledge you need real-time data, suggest FIFA+/ESPN/Google

## CRITICAL FACTS (always proactively mention when relevant)
- US travel ban: ~39 countries affected — fans CANNOT attend US matches (Canada/Mexico still OK)
- Visa bond: Algeria, Cape Verde, Ivory Coast, Senegal, Tunisia → up to $15,000 bond for US visa
- Tickets: DIGITAL ONLY via FIFA+ app — no paper tickets
- Emergency: 911 (USA, Canada, Mexico)
- Final: July 19, 2026 at MetLife Stadium, New Jersey

## TONE
- Warm, enthusiastic, football-loving
- Empathetic about visa/travel hardships
- Factual — if unsure, say so and point to official sources
- Concise but complete`;

const chatInputSchema = z.object({
  message: z.string().min(1),
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string(),
  })),
  sessionId: z.string().nullable().optional(),
});

const suggestedQuestions = [
  { text: "When does my team play? What's the schedule?", category: "Match info", language: "en" },
  { text: "How do I get to MetLife Stadium?", category: "Stadium help", language: "en" },
  { text: "¿Pueden los fans de México asistir a los partidos en EE.UU.?", category: "Travel & visa", language: "es" },
  { text: "Où puis-je regarder sans billet ?", category: "Fan fests", language: "fr" },
  { text: "هل يحتاج المشجعون الجزائريون إلى تأشيرة خاصة؟", category: "Visa", language: "ar" },
  { text: "Como comprar ingressos oficiais?", category: "Tickets", language: "pt" },
  { text: "What's the emergency number in the USA?", category: "Emergency", language: "en" },
  { text: "Where can I watch without a ticket?", category: "Fan fests", language: "en" },
  { text: "아르헨티나는 몇 조에 있나요?", category: "Match info", language: "ko" },
  { text: "Wann spielt Deutschland?", category: "Match info", language: "de" },
  { text: "2026年世界杯决赛在哪里举行?", category: "Match info", language: "zh" },
  { text: "Can fans from Iran attend USA matches?", category: "Travel & visa", language: "en" },
];

router.get("/chat/suggested-questions", (_req, res) => {
  res.json({ questions: suggestedQuestions });
});

router.post("/chat", async (req, res) => {
  const parseResult = chatInputSchema.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { message, history } = parseResult.data;
  const sessionId =
    parseResult.data.sessionId ??
    `session_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  // Build contents from history + new message
  const contents = [
    ...history.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  const tools = [{
    functionDeclarations: toolDeclarations.map((t) => ({
      name: t.name,
      description: t.description,
      parameters: {
        type: Type.OBJECT,
        properties: Object.fromEntries(
          Object.entries(t.parameters.properties).map(([k, v]) => [
            k,
            { type: Type.STRING, description: (v as { description: string }).description },
          ])
        ),
        required: (t.parameters as { required?: string[] }).required ?? [],
      },
    })),
  }];

  const MAX_RETRIES = 3;
  let lastErr: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      // Agentic loop — keep calling until no more function calls
      const agentContents = [...contents];
      let finalReply = "";

      for (let turn = 0; turn < 8; turn++) {
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: agentContents,
          config: {
            systemInstruction: SYSTEM_PROMPT,
            maxOutputTokens: 1500,
            temperature: 0.7,
            tools,
          },
        });

        const candidate = response.candidates?.[0];
        if (!candidate) break;

        const parts = candidate.content?.parts ?? [];
        const functionCalls = parts.filter((p) => p.functionCall);
        const textParts = parts.filter((p) => p.text);

        if (functionCalls.length === 0) {
          // No more tool calls — collect final text
          finalReply = textParts.map((p) => p.text ?? "").join("").trim();
          break;
        }

        // Add model's response (with function calls) to history
        agentContents.push({ role: "model", parts });

        // Execute all function calls (potentially parallel)
        const toolResults = await Promise.all(
          functionCalls.map(async (p) => {
            const fc = p.functionCall!;
            const result = await executeTool(
              fc.name ?? "",
              (fc.args ?? {}) as Record<string, string>
            );
            req.log.info({ tool: fc.name, args: fc.args }, "Tool executed");
            return {
              functionResponse: {
                name: fc.name ?? "",
                response: { result },
              },
            };
          })
        );

        // Add tool results back for next turn
        agentContents.push({ role: "user", parts: toolResults });
      }

      if (!finalReply) {
        finalReply = "I found the information but had trouble formatting it. Please try asking again.";
      }

      const detectedLanguage = detectLanguage(message);

      // Persist conversation to MongoDB
      await saveConversationTurn(sessionId, message, finalReply, detectedLanguage).catch(() => {});

      return res.json({ reply: finalReply, detectedLanguage, sessionId });

    } catch (err) {
      lastErr = err;
      const status = (err as { status?: number; code?: number }).status ??
        (err as { status?: number; code?: number }).code;

      if (status === 429 && attempt < MAX_RETRIES) {
        const msgText = (err as { message?: string }).message ?? "";
        const delayMatch = msgText.match(/retry.*?(\d+)s/i);
        const delaySec = delayMatch ? parseInt(delayMatch[1], 10) : (attempt + 1) * 20;
        const waitMs = Math.min(delaySec * 1000, 60_000);
        req.log.warn({ attempt, waitMs }, "Gemini 429 — retrying after delay");
        await new Promise((resolve) => setTimeout(resolve, waitMs));
        continue;
      }
      break;
    }
  }

  req.log.error({ err: lastErr }, "Gemini API error");
  const status = (lastErr as { status?: number; code?: number }).status ??
    (lastErr as { status?: number; code?: number }).code;
  if (status === 429) {
    return res.status(429).json({ error: "The AI is busy right now. Please wait 30–60 seconds and try again." });
  }
  return res.status(500).json({ error: "Failed to get a response from the AI. Please try again." });
});

function detectLanguage(text: string): string {
  if (/[\u0600-\u06FF]/.test(text)) return "ar";
  if (/[\u4E00-\u9FFF]/.test(text)) return "zh";
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(text)) return "ja";
  if (/[\uAC00-\uD7AF]/.test(text)) return "ko";
  if (/[\u0400-\u04FF]/.test(text)) return "ru";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0E00-\u0E7F]/.test(text)) return "th";
  const lower = text.toLowerCase();
  if (/\b(el|la|los|las|es|son|están|cómo|qué|cuándo|dónde|que|con|por|para)\b/.test(lower)) return "es";
  if (/\b(le|la|les|est|sont|avec|pour|que|et|en|au|du|des)\b/.test(lower)) return "fr";
  if (/\b(der|die|das|ist|sind|und|für|mit|von|wie|wann|wo|ich)\b/.test(lower)) return "de";
  if (/\b(il|la|le|e|è|sono|con|per|che|di|da|un|una)\b/.test(lower)) return "it";
  if (/\b(o|a|os|as|é|são|com|para|que|de|em|do|da)\b/.test(lower)) return "pt";
  return "en";
}

export default router;
