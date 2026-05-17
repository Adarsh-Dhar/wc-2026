import { connectDB } from "./connection";
import { Stadium } from "./models/Stadium";
import { Match } from "./models/Match";
import { Team } from "./models/Team";
import { VisaRule } from "./models/VisaRule";
import { FanFest } from "./models/FanFest";
import { stadiums } from "../knowledge/stadiums";
import { allTeams, schedule } from "../knowledge/schedule";
import { fanFests } from "../knowledge/fanfests";
import { visaInfo } from "../knowledge/visa";
import { logger } from "../lib/logger";

async function seed() {
  await connectDB();

  // ── Stadiums ──────────────────────────────────────────────
  await Stadium.deleteMany({});
  await Stadium.insertMany(stadiums);
  logger.info(`Seeded ${stadiums.length} stadiums`);

  // ── Matches ───────────────────────────────────────────────
  await Match.deleteMany({});
  const matchDocs = schedule.keyMatches.map((m) => ({
    matchLabel: m.match,
    teams: m.teams.split(" vs ").map((t) => t.trim()),
    date: m.date,
    time: (m as { time?: string }).time,
    venue: m.venue,
    city: m.venue.split(",")[1]?.trim() ?? "",
    country: m.venue.includes("Mexico") ? "Mexico" : m.venue.includes("Toronto") ? "Canada" : "USA",
    stage: m.match,
    notes: m.notes,
  }));

  // Also add group-stage rows from the groups object
  const groupMatchDocs: typeof matchDocs = [];
  for (const [grp, data] of Object.entries(schedule.groups)) {
    const teams = (data as { teams: string[] }).teams;
    for (let i = 0; i < teams.length; i++) {
      for (let j = i + 1; j < teams.length; j++) {
        groupMatchDocs.push({
          matchLabel: `Group ${grp}`,
          teams: [teams[i], teams[j]],
          date: "June 2026 (exact TBD)",
          time: undefined,
          venue: "TBD",
          city: "TBD",
          country: "USA/Canada/Mexico",
          stage: "Group Stage",
          group: grp,
          notes: `Group ${grp} match`,
        });
      }
    }
  }

  await Match.insertMany([...matchDocs, ...groupMatchDocs]);
  logger.info(`Seeded ${matchDocs.length + groupMatchDocs.length} matches`);

  // ── Teams ─────────────────────────────────────────────────
  await Team.deleteMany({});
  const visaBanSet = new Set(visaInfo.usTravelBanCountries.map((c) => c.toLowerCase()));
  const visaBondSet = new Set(visaInfo.visaBondCountries.map((v) => v.country.toLowerCase()));

  const teamDocs = allTeams.map((t) => {
    const nameLower = t.country.toLowerCase();
    const hasBan = visaBanSet.has(nameLower) || [...visaBanSet].some((b) => nameLower.includes(b.split(" ")[0].toLowerCase()));
    const hasBond = visaBondSet.has(nameLower) || [...visaBondSet].some((b) => nameLower.includes(b.split(" ")[0].toLowerCase()));
    const bondInfo = visaInfo.visaBondCountries.find((v) =>
      nameLower.includes(v.country.split(" ")[0].toLowerCase())
    );
    return {
      ...t,
      visaWarning: hasBan
        ? `US travel ban applies — fans cannot attend US matches. Canada/Mexico matches still accessible.`
        : hasBond
        ? `Visa bond of ${bondInfo?.bondAmount} required for US visa.`
        : undefined,
    };
  });

  await Team.insertMany(teamDocs);
  logger.info(`Seeded ${teamDocs.length} teams`);

  // ── Visa Rules ────────────────────────────────────────────
  await VisaRule.deleteMany({});
  const visaDocs: object[] = [];

  for (const country of visaInfo.usTravelBanCountries) {
    const bondInfo = visaInfo.visaBondCountries.find((v) =>
      country.toLowerCase().includes(v.country.split(" ")[0].toLowerCase())
    );
    visaDocs.push({
      nationality: country,
      usTravelBan: true,
      visaBondRequired: !!bondInfo,
      visaBondAmount: bondInfo?.bondAmount,
      canAttendUSA: false,
      canAttendCanada: true,
      canAttendMexico: true,
      notes: [
        "US travel ban in effect — cannot obtain US tourist visa",
        "Team exemptions exist for players/officials, not fans",
        "Canada and Mexico matches are fully accessible",
        ...(bondInfo ? [`If ban is lifted: visa bond of ${bondInfo.bondAmount} required`] : []),
      ],
      recommendation: "Attend matches in Canada or Mexico. Check fifa.com for updates on FIFA special event visa.",
    });
  }

  for (const bondEntry of visaInfo.visaBondCountries) {
    const alreadyAdded = visaDocs.some(
      (d) => (d as { nationality: string }).nationality.toLowerCase().includes(bondEntry.country.split(" ")[0].toLowerCase())
    );
    if (!alreadyAdded) {
      visaDocs.push({
        nationality: bondEntry.country,
        usTravelBan: false,
        visaBondRequired: true,
        visaBondAmount: bondEntry.bondAmount,
        canAttendUSA: true,
        canAttendCanada: true,
        canAttendMexico: true,
        notes: [`US visa bond of ${bondEntry.bondAmount} required`, bondEntry.notes],
        recommendation: `Apply for US visa early and prepare ${bondEntry.bondAmount} bond. Or attend in Canada/Mexico to avoid bond requirement.`,
      });
    }
  }

  await VisaRule.insertMany(visaDocs);
  logger.info(`Seeded ${visaDocs.length} visa rules`);

  // ── Fan Fests ─────────────────────────────────────────────
  await FanFest.deleteMany({});
  await FanFest.insertMany(fanFests);
  logger.info(`Seeded ${fanFests.length} fan fests`);

  logger.info("Database seeded successfully");
  process.exit(0);
}

seed().catch((err) => {
  logger.error({ err }, "Seed failed");
  process.exit(1);
});
