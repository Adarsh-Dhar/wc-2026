import { Router } from "express";
import { Stadium } from "../db/models/Stadium";
import { Match } from "../db/models/Match";
import { Team } from "../db/models/Team";
import { VisaRule } from "../db/models/VisaRule";
import { FanFest } from "../db/models/FanFest";
import { stadiums } from "../knowledge/stadiums";
import { allTeams, schedule } from "../knowledge/schedule";
import { fanFests } from "../knowledge/fanfests";
import { visaInfo } from "../knowledge/visa";

const router = Router();

router.post("/admin/seed", async (req, res) => {
  try {
    // Stadiums
    await Stadium.deleteMany({});
    await Stadium.insertMany(stadiums);

    // Matches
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
          } as typeof matchDocs[0]);
        }
      }
    }
    await Match.insertMany([...matchDocs, ...groupMatchDocs]);

    // Teams
    await Team.deleteMany({});
    const visaBanSet = new Set(visaInfo.usTravelBanCountries.map((c) => c.toLowerCase()));
    const teamDocs = allTeams.map((t) => {
      const nameLower = t.country.toLowerCase();
      const hasBan = [...visaBanSet].some((b) => nameLower.includes(b.split(" ")[0].toLowerCase()));
      const bondInfo = visaInfo.visaBondCountries.find((v) =>
        nameLower.includes(v.country.split(" ")[0].toLowerCase())
      );
      return {
        ...t,
        visaWarning: hasBan
          ? `US travel ban — fans cannot attend US matches. Canada/Mexico accessible.`
          : bondInfo
          ? `Visa bond of ${bondInfo.bondAmount} required for US visa.`
          : undefined,
      };
    });
    await Team.insertMany(teamDocs);

    // Visa Rules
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
          "US travel ban — cannot get US tourist visa",
          "Canada and Mexico matches fully accessible",
          ...(bondInfo ? [`Visa bond ${bondInfo.bondAmount} if ban lifted`] : []),
        ],
        recommendation: "Attend matches in Canada or Mexico. Check fifa.com for FIFA special event visa.",
      });
    }
    for (const bondEntry of visaInfo.visaBondCountries) {
      if (!visaDocs.some((d) => (d as { nationality: string }).nationality.toLowerCase().includes(bondEntry.country.split(" ")[0].toLowerCase()))) {
        visaDocs.push({
          nationality: bondEntry.country,
          usTravelBan: false,
          visaBondRequired: true,
          visaBondAmount: bondEntry.bondAmount,
          canAttendUSA: true,
          canAttendCanada: true,
          canAttendMexico: true,
          notes: [`Visa bond ${bondEntry.bondAmount} required for US visa`, bondEntry.notes],
          recommendation: `Apply early and prepare ${bondEntry.bondAmount} bond. Or attend Canada/Mexico to avoid bond.`,
        });
      }
    }
    await VisaRule.insertMany(visaDocs);

    // Fan Fests
    await FanFest.deleteMany({});
    await FanFest.insertMany(fanFests);

    res.json({
      success: true,
      counts: {
        stadiums: stadiums.length,
        matches: matchDocs.length + groupMatchDocs.length,
        teams: teamDocs.length,
        visaRules: visaDocs.length,
        fanFests: fanFests.length,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Seed failed");
    res.status(500).json({ error: String(err) });
  }
});

export default router;
