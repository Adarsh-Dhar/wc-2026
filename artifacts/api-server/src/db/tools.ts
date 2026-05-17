import { Stadium } from "./models/Stadium";
import { Match } from "./models/Match";
import { Team } from "./models/Team";
import { VisaRule } from "./models/VisaRule";
import { FanFest } from "./models/FanFest";
import { Conversation } from "./models/Conversation";

// ── Gemini function declarations (schema) ──────────────────────────────────
export const toolDeclarations = [
  {
    name: "findStadium",
    description: "Look up detailed information about a World Cup 2026 stadium — transit, entry rules, parking, fan zones, prohibited items. Use when a fan asks how to get to a stadium, stadium rules, or what to bring.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Stadium name, city, or country to search for (e.g. 'MetLife', 'Dallas', 'Canada')",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "searchMatches",
    description: "Search match schedule. Use when a fan asks when a team plays, what matches are at a venue, or the tournament schedule.",
    parameters: {
      type: "object",
      properties: {
        team: {
          type: "string",
          description: "Country/team name to find matches for (e.g. 'Argentina', 'Brazil', 'Morocco')",
        },
        group: {
          type: "string",
          description: "Group letter (A-L) to list all group matches",
        },
        stage: {
          type: "string",
          description: "Stage filter: 'Group Stage', 'Round of 32', 'Final', etc.",
        },
      },
    },
  },
  {
    name: "getTeamInfo",
    description: "Get information about a team including their group, World Cup history, and any visa warnings for their fans.",
    parameters: {
      type: "object",
      properties: {
        country: {
          type: "string",
          description: "Country name (e.g. 'Algeria', 'Japan', 'France')",
        },
      },
      required: ["country"],
    },
  },
  {
    name: "lookupVisaRules",
    description: "Look up visa and travel rules for fans from a specific nationality. Use whenever a fan asks about visa requirements, travel bans, or whether they can attend. Always call this before answering visa questions.",
    parameters: {
      type: "object",
      properties: {
        nationality: {
          type: "string",
          description: "Fan's nationality or country (e.g. 'Algerian', 'Algeria', 'Iranian', 'Iran')",
        },
      },
      required: ["nationality"],
    },
  },
  {
    name: "findFanFest",
    description: "Find official fan festivals and viewing events in a city or country. Use when fans ask where to watch without a ticket, free events, or fan zones.",
    parameters: {
      type: "object",
      properties: {
        city: {
          type: "string",
          description: "City name to search fan fests in (e.g. 'Miami', 'Toronto', 'Mexico City')",
        },
        country: {
          type: "string",
          description: "Country to search fan fests in (e.g. 'USA', 'Canada', 'Mexico')",
        },
      },
    },
  },
  {
    name: "getConversationHistory",
    description: "Retrieve the stored conversation history for a session. Use to recall what was previously discussed.",
    parameters: {
      type: "object",
      properties: {
        sessionId: {
          type: "string",
          description: "The session ID to retrieve history for",
        },
      },
      required: ["sessionId"],
    },
  },
];

// ── Tool execution handlers ────────────────────────────────────────────────
export async function executeTool(name: string, args: Record<string, string>): Promise<string> {
  try {
    switch (name) {
      case "findStadium":
        return await findStadium(args.query);
      case "searchMatches":
        return await searchMatches(args.team, args.group, args.stage);
      case "getTeamInfo":
        return await getTeamInfo(args.country);
      case "lookupVisaRules":
        return await lookupVisaRules(args.nationality);
      case "findFanFest":
        return await findFanFest(args.city, args.country);
      case "getConversationHistory":
        return await getConversationHistory(args.sessionId);
      default:
        return `Unknown tool: ${name}`;
    }
  } catch (err) {
    return `Tool ${name} error: ${String(err)}`;
  }
}

async function findStadium(query: string): Promise<string> {
  const results = await Stadium.find(
    { $text: { $search: query } },
    { score: { $meta: "textScore" } }
  ).sort({ score: { $meta: "textScore" } }).limit(2).lean();

  if (!results.length) {
    const fallback = await Stadium.findOne({
      $or: [
        { fifaName: { $regex: query, $options: "i" } },
        { city: { $regex: query, $options: "i" } },
        { country: { $regex: query, $options: "i" } },
      ],
    }).lean();
    if (!fallback) return `No stadium found matching "${query}"`;
    return JSON.stringify(fallback, null, 2);
  }
  return JSON.stringify(results, null, 2);
}

async function searchMatches(team?: string, group?: string, stage?: string): Promise<string> {
  const filter: Record<string, unknown> = {};

  if (team) {
    filter.teams = { $regex: team, $options: "i" };
  }
  if (group) {
    filter.group = group.toUpperCase();
  }
  if (stage) {
    filter.stage = { $regex: stage, $options: "i" };
  }

  const results = await Match.find(filter).limit(20).lean();
  if (!results.length) return `No matches found for the given filters.`;
  return JSON.stringify(results, null, 2);
}

async function getTeamInfo(country: string): Promise<string> {
  const team = await Team.findOne({
    country: { $regex: country, $options: "i" },
  }).lean();

  if (!team) return `Team not found for country: ${country}`;

  const matches = await Match.find({
    teams: { $regex: country, $options: "i" },
  }).limit(10).lean();

  return JSON.stringify({ team, matches }, null, 2);
}

async function lookupVisaRules(nationality: string): Promise<string> {
  // Normalize — strip adjectives like "Algerian" → "Algeria"
  const normalized = nationality.replace(/ian$|an$|ese$|ish$|ean$/i, "").trim();

  const rule = await VisaRule.findOne({
    $or: [
      { nationality: { $regex: nationality, $options: "i" } },
      { nationality: { $regex: normalized, $options: "i" } },
    ],
  }).lean();

  if (!rule) {
    return JSON.stringify({
      nationality,
      usTravelBan: false,
      visaBondRequired: false,
      canAttendUSA: true,
      canAttendCanada: true,
      canAttendMexico: true,
      notes: ["No specific restrictions found in database. Verify with official sources."],
      recommendation: "Check travel.state.gov for current US visa requirements and canada.ca for Canadian entry.",
    });
  }

  return JSON.stringify(rule, null, 2);
}

async function findFanFest(city?: string, country?: string): Promise<string> {
  const filter: Record<string, unknown> = {};

  if (city) filter.city = { $regex: city, $options: "i" };
  if (country) filter.country = { $regex: country, $options: "i" };

  const results = await FanFest.find(filter).limit(5).lean();

  if (!results.length) {
    const fallback = await FanFest.find({
      $text: { $search: [city, country].filter(Boolean).join(" ") },
    }).limit(3).lean();
    if (!fallback.length) return `No fan fests found for the given location.`;
    return JSON.stringify(fallback, null, 2);
  }

  return JSON.stringify(results, null, 2);
}

async function getConversationHistory(sessionId: string): Promise<string> {
  const conv = await Conversation.findOne({ sessionId }).lean();
  if (!conv) return `No conversation history found for session ${sessionId}`;
  return JSON.stringify(conv.messages.slice(-10), null, 2);
}

// ── Conversation persistence ───────────────────────────────────────────────
export async function saveConversationTurn(
  sessionId: string,
  userMessage: string,
  assistantReply: string,
  detectedLanguage: string
): Promise<void> {
  const now = new Date();
  await Conversation.findOneAndUpdate(
    { sessionId },
    {
      $push: {
        messages: {
          $each: [
            { role: "user", content: userMessage, timestamp: now },
            { role: "assistant", content: assistantReply, timestamp: now },
          ],
        },
      },
      $set: { detectedLanguage },
    },
    { upsert: true, new: true }
  );
}
