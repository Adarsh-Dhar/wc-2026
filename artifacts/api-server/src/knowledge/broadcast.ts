export const broadcast = {
  usa: [
    {
      broadcaster: "FOX Sports",
      languages: ["English"],
      coverage: "All Round of 32 matches, all knockout rounds, and Final",
      streaming: "FOX Sports app and foxsports.com (requires cable/satellite login or streaming TV provider)",
      notes: "Main English-language broadcaster in the US. Free over-the-air for subscribers."
    },
    {
      broadcaster: "Telemundo",
      languages: ["Spanish"],
      coverage: "92 out of 104 matches including Final",
      streaming: "Telemundo app, peacock.com",
      notes: "Spanish-language home for US soccer fans. Univision had previous cycles."
    },
    {
      broadcaster: "Peacock (NBC Universal streaming)",
      languages: ["English", "Spanish"],
      coverage: "All 104 matches — the ONLY way to watch every single game in the US",
      streaming: "peacock.com and Peacock app",
      cost: "Peacock subscription required (~$7.99/month with ads, $13.99/month ad-free)",
      notes: "Best option for catching every game including group stage matches not on linear TV"
    }
  ],
  canada: [
    {
      broadcaster: "TSN / CTV",
      languages: ["English"],
      coverage: "Most matches including all Canadian team games",
      streaming: "TSN Direct, TSN app"
    },
    {
      broadcaster: "RDS",
      languages: ["French"],
      coverage: "French-language coverage for Quebec audiences"
    },
    {
      broadcaster: "TVA Sports",
      languages: ["French"],
      coverage: "French-language matches"
    }
  ],
  mexico: [
    {
      broadcaster: "Televisa / Canal 5",
      languages: ["Spanish"],
      coverage: "Free-to-air coverage of major matches including Mexico games"
    },
    {
      broadcaster: "TV Azteca",
      languages: ["Spanish"],
      coverage: "Additional matches including key group stage games"
    },
    {
      broadcaster: "Claro Sports",
      languages: ["Spanish"],
      coverage: "Full tournament coverage on subscription"
    }
  ],
  international: {
    note: "Coverage varies significantly by country. Generally, your national broadcaster or major sports networks will have rights.",
    examples: [
      { region: "UK", broadcaster: "ITV and BBC (free-to-air), TNT Sports" },
      { region: "Brazil", broadcaster: "TV Globo (free), SporTV (subscription)" },
      { region: "Argentina", broadcaster: "TyC Sports, TV Pública" },
      { region: "France", broadcaster: "TF1 and beIN Sports" },
      { region: "Germany", broadcaster: "ARD/ZDF (public), MagentaTV" },
      { region: "Spain", broadcaster: "RTVE (public), Mediapro" },
      { region: "Japan", broadcaster: "Fuji TV, NHK, DAZN" },
      { region: "South Korea", broadcaster: "KBS, MBC, SBS (public)" },
      { region: "Saudi Arabia / Arab world", broadcaster: "beIN Sports" },
      { region: "Africa", broadcaster: "SuperSport, beIN Sports, national public broadcasters" },
      { region: "India/South Asia", broadcaster: "Sports18, JioCinema (streaming)" }
    ]
  }
};

export const ticketing = {
  official: {
    platform: "FIFA ticketing portal",
    url: "https://fifa.com/tickets",
    app: "FIFA+ app (mobile ticket delivery ONLY — no print-at-home)",
    notes: [
      "All tickets are digital — must be stored in the FIFA+ app on your smartphone",
      "Cannot transfer tickets to another FIFA account after purchase",
      "Dynamic pricing — prices fluctuate based on demand",
      "Phase 1 and 2 sales are typically via ballot (random draw), Phase 3 is first-come-first-served",
      "You need a FIFA account to enter the ballot or buy tickets"
    ],
    categories: {
      "Category 1": "Best seats (behind goals, lower tiers) — most expensive",
      "Category 2": "Mid-tier seating — balance of price and view",
      "Category 3": "Upper tiers — most affordable official option",
      "Category 4": "Host nation only — reserved for fans of the hosting nation teams (USA/Canada/Mexico)"
    }
  },
  resale: {
    legal: ["SeatGeek (official resale partner)", "StubHub", "Vivid Seats"],
    warnings: [
      "Only use official resale platforms — counterfeit tickets are rampant",
      "Physical paper resale tickets are NOT valid — only the FIFA app digital ticket works",
      "Prices on resale can be 5-20x face value for high-demand matches (Final, semis)",
      "If buying resale, verify the seller transfers the FIFA account ticket — not just sends a screenshot"
    ]
  },
  hospitality: {
    provider: "On Location (official FIFA hospitality partner)",
    url: "https://onlocationexp.com",
    includes: "Premium seating, stadium tours, exclusive lounges, catering packages",
    notes: "For corporate packages and premium experiences"
  },
  priceRange: {
    groupStage: "$50 - $500+ USD (face value, depending on category and match)",
    knockoutRounds: "$150 - $1,000+ USD",
    final: "$500 - $5,000+ USD (face value, Category 1)",
    note: "Resale prices will be significantly higher for marquee matches"
  }
};
