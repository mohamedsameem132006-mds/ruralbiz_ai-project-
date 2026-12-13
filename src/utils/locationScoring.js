/**
 * Transparent Location Suitability Scoring Engine (0 - 100 Indicative Score)
 *
 * Weight Distribution:
 * - Competitor Density: 25% (Balanced competition is healthy; extreme saturation or total isolation reduces score)
 * - Customer Area / Footfall Attraction Points: 25% (Presence of schools, colleges, markets, residential hubs)
 * - Transport Accessibility: 20% (Bus stands, railway stations, transit access)
 * - Complementary Businesses: 15% (Presence of non-competing supportive trades)
 * - Market Opportunity / Infrastructure Evidence: 15% (Banks, hospitals, overall commercial vitality)
 */

export const calculateSuitabilityScore = ({
  competitors = [],
  infrastructure = [],
  complementary = [],
  radiusKm = 2,
  businessCategory = "Retail",
}) => {
  const compCount = competitors.length;
  const infraCount = infrastructure.length;
  const complemCount = complementary.length;

  // 1. Competitor Density Score (Max 25 points)
  // 0 competitors: 18 pts (risk of unproven market), 1-4 competitors: 25 pts (sweet spot), 5-8: 19 pts, >10: 10 pts
  let compScore = 18;
  let compRationale = "No direct competitors detected in immediate radius. Potential first-mover advantage, but requires field validation of customer demand.";

  if (compCount >= 1 && compCount <= 4) {
    compScore = 25;
    compRationale = `Optimal competitive density (${compCount} direct units within ${radiusKm}km). Validates customer footfall without saturated price-war pressures.`;
  } else if (compCount >= 5 && compCount <= 8) {
    compScore = 19;
    compRationale = `Moderate competition (${compCount} units). Feasible provided clear differentiation or superior service is offered.`;
  } else if (compCount > 8) {
    compScore = 11;
    compRationale = `High competitor concentration (${compCount} units). High customer awareness, but competitive margins will be tight.`;
  }

  // 2. Customer Footfall / Area Evidence Score (Max 25 points)
  // Presence of schools, colleges, markets, residential zones
  const footfallHubs = infrastructure.filter((i) =>
    ["market", "school_college", "supermarket", "grocery"].some((t) =>
      i.types?.includes(t) || i.category?.includes(t) || i.name?.toLowerCase().includes("school") || i.name?.toLowerCase().includes("market")
    )
  );
  let footfallScore = Math.min(25, 8 + footfallHubs.length * 4);
  let footfallRationale = `${footfallHubs.length} nearby footfall magnets (markets, education, retail clusters) within search area.`;

  // 3. Transport Accessibility Score (Max 20 points)
  const transitHubs = infrastructure.filter((i) =>
    ["bus_station", "transit_station", "train_station"].some((t) =>
      i.types?.includes(t) || i.name?.toLowerCase().includes("bus") || i.name?.toLowerCase().includes("railway")
    )
  );
  let transitScore = transitHubs.length > 0 ? 20 : 12;
  let transitRationale =
    transitHubs.length > 0
      ? `Transit infrastructure verified nearby (${transitHubs.length} bus/transit stations for raw material & worker mobility).`
      : "Standard rural road connectivity. No major bus terminus or railway junction located inside immediate search radius.";

  // 4. Complementary Businesses Score (Max 15 points)
  let complemScore = Math.min(15, 6 + complemCount * 3);
  let complemRationale = `${complemCount} complementary services nearby supporting shared consumer footfall.`;

  // 5. Market Infrastructure Evidence (Max 15 points)
  const financialHealthHubs = infrastructure.filter((i) =>
    ["bank", "atm", "hospital"].some((t) => i.types?.includes(t))
  );
  let infraScore = Math.min(15, 7 + financialHealthHubs.length * 3);
  let infraRationale = `${financialHealthHubs.length} banking, healthcare, and essential utility points detected.`;

  const totalScore = Math.round(compScore + footfallScore + transitScore + complemScore + infraScore);

  let verdict = "Highly Suitable Location";
  let verdictColor = "emerald";
  if (totalScore < 60) {
    verdict = "Requires Detailed Physical Survey";
    verdictColor = "amber";
  } else if (totalScore < 75) {
    verdict = "Moderately Favorable Location";
    verdictColor = "teal";
  }

  return {
    totalScore,
    verdict,
    verdictColor,
    breakdown: [
      {
        factor: "Competitive Density Balance",
        weight: "25%",
        score: compScore,
        maxScore: 25,
        rationale: compRationale,
      },
      {
        factor: "Customer Footfall Anchors",
        weight: "25%",
        score: footfallScore,
        maxScore: 25,
        rationale: footfallRationale,
      },
      {
        factor: "Transit & Logistics Accessibility",
        weight: "20%",
        score: transitScore,
        maxScore: 20,
        rationale: transitRationale,
      },
      {
        factor: "Complementary Business Ecosystem",
        weight: "15%",
        score: complemScore,
        maxScore: 15,
        rationale: complemRationale,
      },
      {
        factor: "Civic & Financial Infrastructure",
        weight: "15%",
        score: infraScore,
        maxScore: 15,
        rationale: infraRationale,
      },
    ],
    confidenceNote:
      "Indicative assessment based on verified geographical markers and nearby commercial listings. Physical site inspection of local foot-traffic, electricity reliability, and rental rates is strongly recommended.",
  };
};
