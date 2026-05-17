import { stadiums } from "./stadiums";
import { visaInfo } from "./visa";
import { fanFests, emergencyContacts } from "./fanfests";
import { schedule, allTeams } from "./schedule";
import { broadcast, ticketing } from "./broadcast";

export function buildKnowledgeBaseContext(): string {
  return `
# FIFA WORLD CUP 2026 — COMPLETE KNOWLEDGE BASE

## TOURNAMENT OVERVIEW
- Dates: June 11 – July 19, 2026
- Host Countries: United States, Canada, Mexico
- Teams: 48 teams, 104 matches
- Format: Groups A-L (4 teams each), top 2 from each group + 8 best 3rd-place teams advance to Round of 32
- The Final is on July 19, 2026 at MetLife Stadium, New Jersey

## SCHEDULE HIGHLIGHTS
${JSON.stringify(schedule, null, 2)}

## ALL 48 TEAMS
${JSON.stringify(allTeams, null, 2)}

## 16 STADIUMS — FULL DETAILS
${JSON.stringify(stadiums, null, 2)}

## VISA & TRAVEL RESTRICTIONS — CRITICAL INFORMATION
${JSON.stringify(visaInfo, null, 2)}

## FAN FESTIVALS & EMERGENCY CONTACTS
${JSON.stringify(fanFests, null, 2)}
${JSON.stringify(emergencyContacts, null, 2)}

## BROADCAST & TICKETING INFORMATION
${JSON.stringify(broadcast, null, 2)}
${JSON.stringify(ticketing, null, 2)}
`;
}
