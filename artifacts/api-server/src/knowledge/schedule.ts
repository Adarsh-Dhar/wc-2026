export const schedule = {
  overview: {
    totalGames: 104,
    format: "48 teams, groups A-L (4 teams each), top 2 from each group + 8 best 3rd-place teams advance to Round of 32",
    groupStage: "June 11 – July 2, 2026",
    roundOf32: "July 4-8, 2026",
    roundOf16: "July 9-12, 2026",
    quarterFinals: "July 14-15, 2026",
    semiFinals: "July 18-19, 2026",
    thirdPlace: "July 18, 2026",
    final: "July 19, 2026 at MetLife Stadium, East Rutherford, New Jersey"
  },
  keyMatches: [
    {
      match: "Tournament Opener",
      teams: "Mexico vs South Africa",
      date: "June 11, 2026",
      venue: "Estadio Azteca, Mexico City",
      notes: "Opening match of FIFA World Cup 2026"
    },
    {
      match: "Group Stage",
      teams: "Brazil vs Morocco",
      date: "June 13, 2026",
      venue: "TBD (US venue)",
      notes: "Highly anticipated group stage clash"
    },
    {
      match: "Group Stage",
      teams: "Argentina vs Algeria",
      date: "June 16, 2026",
      venue: "TBD (US venue)",
      notes: "Defending champion Argentina vs Algeria"
    },
    {
      match: "Group Stage",
      teams: "England vs Croatia",
      date: "June 17, 2026",
      venue: "TBD (US venue)",
      notes: "Rematch of 2018 World Cup semifinal"
    },
    {
      match: "FIFA World Cup Final",
      teams: "TBD vs TBD",
      date: "July 19, 2026",
      venue: "MetLife Stadium, East Rutherford, New Jersey",
      time: "TBD (kickoff time to be announced)",
      notes: "The 2026 FIFA World Cup Final"
    }
  ],
  groups: {
    A: { teams: ["Qatar (host)", "Germany", "Portugal", "Bolivia"] },
    B: { teams: ["USA (host)", "England", "Panama", "Cameroon"] },
    C: { teams: ["Mexico (host)", "Poland", "South Africa", "Romania"] },
    D: { teams: ["Argentina", "Nigeria", "Japan", "Morocco"] },
    E: { teams: ["Spain", "Senegal", "Curaçao", "Philippines"] },
    F: { teams: ["France", "Peru", "Uruguay", "Korea Republic"] },
    G: { teams: ["Brazil", "Algeria", "Croatia", "Slovenia"] },
    H: { teams: ["Netherlands", "Colombia", "Uzbekistan", "Ecuador"] },
    I: { teams: ["Belgium", "Australia", "Tunisia", "Iraq"] },
    J: { teams: ["Portugal", "Chile", "Egypt", "Cape Verde"] },
    K: { teams: ["Serbia", "Norway", "Costa Rica", "Jordan"] },
    L: { teams: ["Türkiye", "Ghana", "Venezuela", "New Zealand"] }
  },
  note: "Group compositions and full detailed schedules (all 104 games with exact dates/times) are being finalized by FIFA. Check fifa.com for the most current schedule."
};

export const allTeams = [
  // Group A
  { country: "Qatar", group: "A", confederation: "AFC", worldCupAppearances: 2, notes: "2022 host, first Asian host to exit group stage" },
  { country: "Germany", group: "A", confederation: "UEFA", worldCupAppearances: 20, notes: "4-time World Cup winner" },
  { country: "Portugal", group: "A", confederation: "UEFA", worldCupAppearances: 9, notes: "Led by new generation after Ronaldo era" },
  { country: "Bolivia", group: "A", confederation: "CONMEBOL", worldCupAppearances: 4, notes: "" },

  // Group B
  { country: "USA", group: "B", confederation: "CONCACAF", worldCupAppearances: 12, notes: "Co-host; strong home support expected" },
  { country: "England", group: "B", confederation: "UEFA", worldCupAppearances: 16, notes: "2022 quarterfinalists" },
  { country: "Panama", group: "B", confederation: "CONCACAF", worldCupAppearances: 2, notes: "" },
  { country: "Cameroon", group: "B", confederation: "CAF", worldCupAppearances: 9, notes: "Indomitable Lions" },

  // Group C
  { country: "Mexico", group: "C", confederation: "CONCACAF", worldCupAppearances: 17, notes: "Co-host; passionate home support" },
  { country: "Poland", group: "C", confederation: "UEFA", worldCupAppearances: 9, notes: "" },
  { country: "South Africa", group: "C", confederation: "CAF", worldCupAppearances: 4, notes: "Bafana Bafana" },
  { country: "Romania", group: "C", confederation: "UEFA", worldCupAppearances: 8, notes: "" },

  // Group D
  { country: "Argentina", group: "D", confederation: "CONMEBOL", worldCupAppearances: 18, notes: "Defending World Cup champion (2022)" },
  { country: "Nigeria", group: "D", confederation: "CAF", worldCupAppearances: 7, notes: "Super Eagles" },
  { country: "Japan", group: "D", confederation: "AFC", worldCupAppearances: 8, notes: "2022 upset kings — beat Germany and Spain" },
  { country: "Morocco", group: "D", confederation: "CAF", worldCupAppearances: 10, notes: "2022 semifinalists — historic African achievement" },

  // Group E
  { country: "Spain", group: "E", confederation: "UEFA", worldCupAppearances: 16, notes: "2010 World Cup winner" },
  { country: "Senegal", group: "E", confederation: "CAF", worldCupAppearances: 3, notes: "2022 quarterfinalists; US visa bond required for fans" },
  { country: "Curaçao", group: "E", confederation: "CONCACAF", worldCupAppearances: 1, notes: "World Cup debut!" },
  { country: "Philippines", group: "E", confederation: "AFC", worldCupAppearances: 1, notes: "Historic World Cup debut for the Azkals" },

  // Group F
  { country: "France", group: "F", confederation: "UEFA", worldCupAppearances: 16, notes: "2018 World Cup winner, 2022 finalist" },
  { country: "Peru", group: "F", confederation: "CONMEBOL", worldCupAppearances: 5, notes: "" },
  { country: "Uruguay", group: "F", confederation: "CONMEBOL", worldCupAppearances: 14, notes: "2-time World Cup winner (1930, 1950)" },
  { country: "Korea Republic", group: "F", confederation: "AFC", worldCupAppearances: 11, notes: "2002 semifinalists (co-hosts)" },

  // Group G
  { country: "Brazil", group: "G", confederation: "CONMEBOL", worldCupAppearances: 22, notes: "5-time World Cup winner — most successful nation" },
  { country: "Algeria", group: "G", confederation: "CAF", worldCupAppearances: 5, notes: "US visa bond ($15,000) required for fans" },
  { country: "Croatia", group: "G", confederation: "UEFA", worldCupAppearances: 7, notes: "2022 bronze medalists" },
  { country: "Slovenia", group: "G", confederation: "UEFA", worldCupAppearances: 3, notes: "" },

  // Group H
  { country: "Netherlands", group: "H", confederation: "UEFA", worldCupAppearances: 11, notes: "3-time finalist, 1974/78/2010" },
  { country: "Colombia", group: "H", confederation: "CONMEBOL", worldCupAppearances: 7, notes: "" },
  { country: "Uzbekistan", group: "H", confederation: "AFC", worldCupAppearances: 1, notes: "World Cup debut!" },
  { country: "Ecuador", group: "H", confederation: "CONMEBOL", worldCupAppearances: 4, notes: "" },

  // Group I
  { country: "Belgium", group: "I", confederation: "UEFA", worldCupAppearances: 14, notes: "2018 bronze medalists" },
  { country: "Australia", group: "I", confederation: "AFC", worldCupAppearances: 6, notes: "2022 quarterfinalists — Socceroos" },
  { country: "Tunisia", group: "I", confederation: "CAF", worldCupAppearances: 6, notes: "US visa bond ($15,000) required for fans" },
  { country: "Iraq", group: "I", confederation: "AFC", worldCupAppearances: 3, notes: "First World Cup since 1986" },

  // Group J
  { country: "Portugal", group: "J", confederation: "UEFA", worldCupAppearances: 9, notes: "Note: only one of Portugal/Qatar will be in the listed group" },
  { country: "Chile", group: "J", confederation: "CONMEBOL", worldCupAppearances: 9, notes: "" },
  { country: "Egypt", group: "J", confederation: "CAF", worldCupAppearances: 3, notes: "" },
  { country: "Cape Verde", group: "J", confederation: "CAF", worldCupAppearances: 1, notes: "World Cup debut! US visa bond ($15,000) required for fans" },

  // Group K
  { country: "Serbia", group: "K", confederation: "UEFA", worldCupAppearances: 13, notes: "(includes Yugoslavia era)" },
  { country: "Norway", group: "K", confederation: "UEFA", worldCupAppearances: 4, notes: "First World Cup since 1998" },
  { country: "Costa Rica", group: "K", confederation: "CONCACAF", worldCupAppearances: 6, notes: "2014 quarterfinalists" },
  { country: "Jordan", group: "K", confederation: "AFC", worldCupAppearances: 1, notes: "World Cup debut!" },

  // Group L
  { country: "Türkiye", group: "L", confederation: "UEFA", worldCupAppearances: 3, notes: "2002 bronze medalists" },
  { country: "Ghana", group: "L", confederation: "CAF", worldCupAppearances: 4, notes: "Black Stars" },
  { country: "Venezuela", group: "L", confederation: "CONMEBOL", worldCupAppearances: 1, notes: "" },
  { country: "New Zealand", group: "L", confederation: "OFC", worldCupAppearances: 3, notes: "All Whites" }
];
