import { stadiums } from "./stadiums";
import { visaInfo } from "./visa";
import { fanFests, emergencyContacts } from "./fanfests";
import { schedule, allTeams } from "./schedule";
import { broadcast, ticketing } from "./broadcast";

export function buildKnowledgeBaseContext(): string {
  return `# FIFA WORLD CUP 2026 KNOWLEDGE BASE
TOURNAMENT: June 11–July 19 2026. Hosts: USA, Canada, Mexico. 48 teams, 104 matches, Groups A-L (4 teams each), top 2 + 8 best 3rd-place → Round of 32. Final: July 19 at MetLife Stadium NJ.

## SCHEDULE
${JSON.stringify(schedule)}

## TEAMS (48)
${JSON.stringify(allTeams)}

## STADIUMS (16)
${JSON.stringify(stadiums)}

## VISA & TRAVEL
${JSON.stringify(visaInfo)}

## FAN FESTS & EMERGENCIES
${JSON.stringify(fanFests)}
${JSON.stringify(emergencyContacts)}

## BROADCAST & TICKETS
${JSON.stringify(broadcast)}
${JSON.stringify(ticketing)}`;
}
