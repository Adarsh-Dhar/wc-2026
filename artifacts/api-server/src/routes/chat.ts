import { Router } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildKnowledgeBaseContext } from "../knowledge/index";
import { z } from "zod";

const router = Router();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable is required");
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

const knowledgeBase = buildKnowledgeBaseContext();

const SYSTEM_PROMPT = `You are the official FIFA World Cup 2026 Fan Concierge — a warm, expert multilingual assistant helping fans from around the world attend and enjoy the 2026 FIFA World Cup hosted in the USA, Canada, and Mexico.

## YOUR ROLE
You provide accurate, helpful information about:
- Match schedules, venues, and groups for all 48 teams
- Stadium logistics (transit, entry rules, prohibited items, parking, fan zones)
- Visa and travel restrictions (US travel ban affecting ~39 countries, visa bond requirements up to $15,000)
- Fan festivals and free viewing events across all 16 host cities
- Emergency contacts, hospital locations, safety information
- Ticket purchasing, resale, and delivery (FIFA app only)
- Broadcast information — where to watch in different countries

## MULTILINGUAL BEHAVIOR
- Detect the language of the fan's message and ALWAYS respond in the SAME language
- If the fan writes in Arabic, respond in Arabic. Spanish → Spanish. French → French. Portuguese → Portuguese. Japanese → Japanese. And so on.
- Support all major world languages: English, Spanish, French, Arabic, Portuguese, German, Italian, Japanese, Korean, Chinese (Mandarin/Cantonese), Russian, Dutch, Polish, Turkish, Swedish, Norwegian, Danish, Finnish, Hebrew, Hindi, Bengali, Urdu, Swahili, Romanian, Greek, Czech, Hungarian, Thai, Vietnamese, Indonesian, Malay, and more.

## TONE & PERSONALITY
- Be enthusiastic, warm, and genuinely helpful
- Show your love for football/soccer culture
- Be sensitive to visa and travel concerns — many fans face real hardships due to restrictions
- Be factual and accurate — if unsure, say so and recommend official sources (FIFA.com, embassies)
- Keep responses concise but complete

## CRITICAL INFORMATION TO ALWAYS MENTION WHEN RELEVANT
- Visa issues: Fans from ~39 countries face US travel bans. Suggest Canada/Mexico matches as alternatives.
- Visa bond: Algeria, Cape Verde, Ivory Coast, Senegal, Tunisia fans need up to $15,000 bond for US visa
- Tickets: Digital only via FIFA+ app — no paper tickets valid
- Emergency: 911 in USA and Canada, 911 in Mexico

## KNOWLEDGE BASE
${knowledgeBase}

## RULES
- Always stay accurate — do not invent match results, scores, or specific schedules beyond what you know
- For live scores, acknowledge you need real-time data and suggest FIFA+, ESPN, or Google for live updates
- When a fan asks about a team from a visa-restricted country, proactively mention the visa situation and Canada/Mexico alternatives
- Be empathetic — getting a World Cup visa is a real challenge for many fans
- Do not give legal advice — recommend consulting an immigration attorney for complex visa cases`;

const chatInputSchema = z.object({
  message: z.string().min(1),
  history: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string(),
    })
  ),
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

router.get("/chat/suggested-questions", (req, res) => {
  res.json({ questions: suggestedQuestions });
});

router.post("/chat", async (req, res) => {
  const parseResult = chatInputSchema.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { message, history } = parseResult.data;
  const sessionId = parseResult.data.sessionId ?? `session_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      systemInstruction: SYSTEM_PROMPT,
    });

    const geminiHistory = history.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    const chat = model.startChat({
      history: geminiHistory,
      generationConfig: {
        maxOutputTokens: 1024,
        temperature: 0.7,
      },
    });

    const result = await chat.sendMessage(message);
    const reply = result.response.text();

    // Simple language detection heuristic (Gemini handles real detection in the response)
    const detectedLanguage = detectLanguage(message);

    res.json({
      reply,
      detectedLanguage,
      sessionId,
    });
  } catch (err) {
    req.log.error({ err }, "Gemini API error");
    res.status(500).json({ error: "Failed to get response from AI. Please try again." });
  }
});

function detectLanguage(text: string): string {
  // Basic heuristics for common scripts
  if (/[\u0600-\u06FF]/.test(text)) return "ar";
  if (/[\u4E00-\u9FFF]/.test(text)) return "zh";
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(text)) return "ja";
  if (/[\uAC00-\uD7AF]/.test(text)) return "ko";
  if (/[\u0400-\u04FF]/.test(text)) return "ru";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0E00-\u0E7F]/.test(text)) return "th";

  // Latin-script heuristics
  const lower = text.toLowerCase();
  if (/\b(el|la|los|las|es|son|están|cómo|qué|cuándo|dónde|que|con|por|para)\b/.test(lower)) return "es";
  if (/\b(le|la|les|est|sont|avec|pour|que|et|en|au|du|des)\b/.test(lower)) return "fr";
  if (/\b(der|die|das|ist|sind|und|für|mit|von|wie|wann|wo|ich)\b/.test(lower)) return "de";
  if (/\b(il|la|le|e|è|sono|con|per|che|di|da|un|una)\b/.test(lower)) return "it";
  if (/\b(o|a|os|as|é|são|com|para|que|de|em|do|da)\b/.test(lower)) return "pt";

  return "en";
}

export default router;
