/**
 * Transparent Business Feasibility Scoring Engine
 * 
 * Computes an objective score out of 100 with clear, documented sub-criteria:
 * 1. Investment Affordability (Max 25 pts)
 * 2. Location & Cluster Suitability (Max 20 pts)
 * 3. Market Demand & Local Evidence (Max 20 pts)
 * 4. Competitive Density & Saturation (Max 15 pts)
 * 5. Debt Service & Cash Flow Safety (Max 10 pts)
 * 6. Operational & Skill Complexity (Max 10 pts)
 */

export const calculateAdvisorFeasibilityScore = ({
  venture,
  ownCapital = 50000,
  netLoanRequired = 0,
  locationSuitability = 85,
  competitorCount = 0,
  dscr = 1.5,
  education = "Degree/Diploma/ITI",
}) => {
  if (!venture) {
    return {
      totalScore: 0,
      rating: "Insufficient Data",
      color: "text-slate-400",
      breakdown: null,
      isSufficientData: false,
    };
  }

  const breakdown = [];

  // 1. Investment Affordability (Max 25 pts)
  // Higher own-capital coverage = less debt stress
  const cost = Number(venture.totalCost) || 50000;
  const capital = Number(ownCapital) || 50000;
  const coverageRatio = capital / cost;
  let investScore = 10;
  let investNote = "";

  if (coverageRatio >= 0.8) {
    investScore = 25;
    investNote = "Full / near-full equity; minimal to zero loan stress";
  } else if (coverageRatio >= 0.5) {
    investScore = 22;
    investNote = "Healthy 50%+ own margin coverage";
  } else if (coverageRatio >= 0.25) {
    investScore = 18;
    investNote = "Standard 25%+ MSME promoter contribution";
  } else if (coverageRatio >= 0.1) {
    investScore = 14;
    investNote = "Eligible for high-leverage 90% bank loan/subsidy";
  } else {
    investScore = 8;
    investNote = "High capital shortfall; requires aggressive borrowing";
  }

  breakdown.push({
    category: "Investment Affordability",
    score: investScore,
    max: 25,
    note: investNote,
  });

  // 2. Location & Cluster Suitability (Max 20 pts)
  const locRaw = Math.min(100, Math.max(0, locationSuitability));
  const locScore = Math.round((locRaw / 100) * 20);
  breakdown.push({
    category: "Location & Cluster Fit",
    score: locScore,
    max: 20,
    note: locRaw >= 80 ? "Strong raw material / industrial cluster match" : "Moderate regional compatibility",
  });

  // 3. Market Demand & Local Evidence (Max 20 pts)
  let demandScore = 16;
  if (["Food Processing", "Dairy", "Agriculture"].includes(venture.sector)) {
    demandScore = 19; // Staple daily consumption in rural TN
  } else if (["Textile", "Coir", "Automobile Workshop"].includes(venture.sector)) {
    demandScore = 17;
  } else {
    demandScore = 15;
  }

  breakdown.push({
    category: "Market Demand Evidence",
    score: demandScore,
    max: 20,
    note: `Resilient daily rural/semi-urban demand for ${venture.sector}`,
  });

  // 4. Competitive Saturation (Max 15 pts)
  // 1-4 competitors = ideal active market with space; 0 = unproven; >10 = crowded
  let compScore = 12;
  let compNote = "";
  if (competitorCount === 0) {
    compScore = 10;
    compNote = "Pioneer / unproven commercial cluster";
  } else if (competitorCount <= 4) {
    compScore = 15;
    compNote = "Healthy commercial footfall with clear market gap";
  } else if (competitorCount <= 8) {
    compScore = 12;
    compNote = "Moderate local competition; requires differentiation";
  } else {
    compScore = 8;
    compNote = "Denser cluster; established competitors nearby";
  }

  breakdown.push({
    category: "Competition & Density",
    score: compScore,
    max: 15,
    note: compNote,
  });

  // 5. Debt Service & Cash Flow (Max 10 pts)
  let dscrScore = 8;
  if (netLoanRequired === 0) {
    dscrScore = 10; // Zero debt = zero repayment risk
  } else if (dscr >= 1.75) {
    dscrScore = 10;
  } else if (dscr >= 1.3) {
    dscrScore = 8;
  } else if (dscr >= 1.0) {
    dscrScore = 5;
  } else {
    dscrScore = 2;
  }

  breakdown.push({
    category: "Loan Affordability (DSCR)",
    score: dscrScore,
    max: 10,
    note: netLoanRequired === 0 ? "Zero bank debt obligation" : `${dscr}x projected operating cash coverage`,
  });

  // 6. Operational & Skill Complexity (Max 10 pts)
  const skillsCount = (venture.requiredSkills || []).length;
  let skillScore = 8;
  if (skillsCount <= 2) {
    skillScore = 10; // Readily trainable / low entry barrier
  } else if (skillsCount <= 4) {
    skillScore = 8;
  } else {
    skillScore = 6;
  }

  breakdown.push({
    category: "Operational Simplicity",
    score: skillScore,
    max: 10,
    note: `${skillsCount} core skills required; practical rural execution`,
  });

  const totalScore = breakdown.reduce((sum, b) => sum + b.score, 0);

  let rating = "Good Feasibility";
  let color = "text-emerald-500";
  let badgeBg = "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/30 text-emerald-400";

  if (totalScore < 60) {
    rating = "High Risk / Unfavorable";
    color = "text-rose-500";
    badgeBg = "bg-rose-50 dark:bg-rose-950/40 border-rose-500/30 text-rose-400";
  } else if (totalScore < 75) {
    rating = "Moderate / Caution Required";
    color = "text-amber-500";
    badgeBg = "bg-amber-50 dark:bg-amber-950/40 border-amber-500/30 text-amber-400";
  }

  return {
    totalScore,
    rating,
    color,
    badgeBg,
    breakdown,
    isSufficientData: true,
  };
};
