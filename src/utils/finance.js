/**
 * Single source of truth for all financial, loan, and subsidy calculations.
 * Used across Dashboard, Loan Calculator, Financial Planner, Business Advisor, and Schemes.
 */

/**
 * Format currency to Indian Rupee notation (e.g. ₹4,49,373) using Intl.NumberFormat
 */
export const formatINR = (amount, includeDecimals = false) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: includeDecimals ? 2 : 0,
    minimumFractionDigits: includeDecimals ? 2 : 0,
  }).format(num);
};

/**
 * Format number into short Indian Rupee notation (e.g. ₹3.5L, ₹1.2Cr)
 */
export const formatINRShort = (amount) => {
  const num = Number(amount) || 0;
  if (Math.abs(num) >= 10000000) {
    return `₹${(num / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
  }
  if (Math.abs(num) >= 100000) {
    return `₹${(num / 100000).toFixed(2).replace(/\.00$/, "")} L`;
  }
  if (Math.abs(num) >= 1000) {
    return `₹${(num / 1000).toFixed(1).replace(/\.0$/, "")} k`;
  }
  return `₹${num.toLocaleString("en-IN")}`;
};

/**
 * Reducing-balance monthly EMI calculation
 * Formula: EMI = [P * r * (1 + r)^n] / [(1 + r)^n - 1]
 * If moratoriumMonths is specified, simple interest during moratorium is computed.
 */
export const calculateEMI = (
  principal,
  annualRate,
  tenureYears,
  moratoriumMonths = 0
) => {
  const P = Number(principal) || 0;
  const annualR = Number(annualRate) || 0;
  const tenure = Number(tenureYears) || 1;
  const morMonths = Number(moratoriumMonths) || 0;

  const n = tenure * 12;
  if (P <= 0 || n <= 0) return 0;
  if (annualR <= 0) return Math.round(P / n);

  const r = annualR / 12 / 100;

  // If moratorium exists and capitalized, effective principal increases
  const effectiveP = P; // standard EMI over regular tenure

  const compound = Math.pow(1 + r, n);
  const emi = (effectiveP * r * compound) / (compound - 1);
  return Math.round(emi);
};

/**
 * Generate month-by-month and year-by-year amortization schedule
 */
export const generateAmortizationSchedule = (
  principal,
  annualRate,
  tenureYears,
  moratoriumMonths = 0
) => {
  const P = Number(principal) || 0;
  const rate = Number(annualRate) || 0;
  const tenure = Number(tenureYears) || 1;
  const morMonths = Number(moratoriumMonths) || 0;

  const n = tenure * 12;
  if (P <= 0 || n <= 0) return [];

  const r = rate > 0 ? rate / 12 / 100 : 0;
  const emi = calculateEMI(P, rate, tenure, morMonths);

  let balance = P;
  const schedule = [];

  // 1. Moratorium months (interest only / deferred)
  for (let m = 1; m <= morMonths; m++) {
    const interest = r > 0 ? Math.round(balance * r) : 0;
    schedule.push({
      month: m,
      year: Math.ceil(m / 12),
      isMoratorium: true,
      emi: interest,
      principalPaid: 0,
      interestPaid: interest,
      remainingBalance: balance,
    });
  }

  // 2. Regular repayment months
  for (let m = 1; m <= n; m++) {
    const overallMonth = morMonths + m;
    const interest = r > 0 ? Math.round(balance * r) : 0;
    const principalPaid = Math.min(balance, Math.max(0, emi - interest));
    balance = Math.max(0, balance - principalPaid);

    schedule.push({
      month: overallMonth,
      year: Math.ceil(overallMonth / 12),
      isMoratorium: false,
      emi,
      principalPaid,
      interestPaid: interest,
      remainingBalance: balance,
    });
  }

  return schedule;
};

/**
 * Comprehensive loan details calculation
 */
export const calculateLoanDetails = ({
  principal,
  annualRate,
  tenureYears,
  moratoriumMonths = 0,
}) => {
  const P = Number(principal) || 0;
  const rate = Number(annualRate) || 0;
  const tenure = Number(tenureYears) || 1;
  const morMonths = Number(moratoriumMonths) || 0;
  const n = tenure * 12;

  const emi = calculateEMI(P, rate, tenure, morMonths);
  const r = rate > 0 ? rate / 12 / 100 : 0;

  const moratoriumInterest = morMonths > 0 ? Math.round(P * r * morMonths) : 0;
  const regularInterest = Math.max(0, emi * n - P);
  const totalInterest = regularInterest + moratoriumInterest;
  const totalRepayment = P + totalInterest;

  return {
    principal: P,
    annualRate: rate,
    tenureYears: tenure,
    tenureMonths: n,
    moratoriumMonths: morMonths,
    monthlyEMI: emi,
    moratoriumInterest,
    totalInterest,
    totalRepayment,
    interestToPrincipalRatio: P > 0 ? Number(((totalInterest / P) * 100).toFixed(1)) : 0,
  };
};

/**
 * Deterministic Subsidy calculation per Government Scheme Rules
 * 
 * Rules:
 * - PMEGP rural: 35% for Special Categories, 25% for General
 * - PMEGP urban: 25% for Special Categories, 15% for General
 *   Special Categories: SC, ST, OBC, Women, Minorities, PH, Ex-servicemen
 *   Max project cost: ₹50 Lakh (Mfg), ₹20 Lakh (Service)
 * - NEEDS: 25% capital subsidy, max cap ₹75 Lakh
 * - UYEGP: 25% subsidy, max ₹3.75L (manufacturing) / ₹1.25L (services / business)
 * - MUDRA: loan only, NO subsidy (0%)
 * - PMFME: 35% credit-linked capital subsidy, max cap ₹10 Lakh
 */
export const calculateSubsidy = (
  schemeName = "",
  category = "General",
  locationType = "Rural",
  projectCost = 0,
  sector = "manufacturing"
) => {
  const cost = Number(projectCost) || 0;
  const scheme = (schemeName || "").toLowerCase();
  const loc = (locationType || "Rural").toLowerCase();
  const cat = (category || "General").toLowerCase();
  const sec = (sector || "manufacturing").toLowerCase();

  const isSpecialCategory = [
    "sc",
    "st",
    "obc",
    "women",
    "minorities",
    "minority",
    "ph",
    "differently abled",
    "ex-servicemen",
    "special",
  ].some((c) => cat.includes(c));

  // Default structure
  let percentage = 0;
  let maxCap = Infinity;
  let ownContributionPct = 10;
  let description = "";

  if (scheme.includes("pmegp")) {
    const isRural = loc.includes("rural");
    if (isRural) {
      percentage = isSpecialCategory ? 35 : 25;
      ownContributionPct = isSpecialCategory ? 5 : 10;
      description = isSpecialCategory
        ? "35% Rural Subsidy for Special Category (SC/ST/OBC/Women/Minority/PH)"
        : "25% Rural Subsidy for General Category";
    } else {
      percentage = isSpecialCategory ? 25 : 15;
      ownContributionPct = isSpecialCategory ? 5 : 10;
      description = isSpecialCategory
        ? "25% Urban Subsidy for Special Category"
        : "15% Urban Subsidy for General Category";
    }
    // Max project limits
    const maxProject = sec.includes("service") ? 2000000 : 5000000;
    const eligibleCost = Math.min(cost, maxProject);
    const calculatedAmount = Math.round((eligibleCost * percentage) / 100);

    return {
      scheme: "PMEGP",
      subsidyPercentage: percentage,
      subsidyAmount: calculatedAmount,
      eligibleProjectCost: eligibleCost,
      ownContributionPct,
      ownContributionAmount: Math.round((cost * ownContributionPct) / 100),
      bankLoanAmount: Math.max(0, cost - calculatedAmount - Math.round((cost * ownContributionPct) / 100)),
      maxCap: null,
      description,
      hasSubsidy: true,
    };
  }

  if (scheme.includes("needs")) {
    percentage = 25;
    maxCap = 7500000; // ₹75 Lakhs cap
    ownContributionPct = isSpecialCategory ? 5 : 10;
    const rawSubsidy = (cost * percentage) / 100;
    const subsidyAmount = Math.round(Math.min(rawSubsidy, maxCap));

    return {
      scheme: "NEEDS",
      subsidyPercentage: 25,
      subsidyAmount,
      eligibleProjectCost: cost,
      ownContributionPct,
      ownContributionAmount: Math.round((cost * ownContributionPct) / 100),
      bankLoanAmount: Math.max(0, cost - subsidyAmount - Math.round((cost * ownContributionPct) / 100)),
      maxCap,
      description: "25% Capital Subsidy capped at ₹75 Lakhs under NEEDS (TN Govt)",
      hasSubsidy: true,
    };
  }

  if (scheme.includes("uyegp")) {
    percentage = 25;
    // Manufacturing cap ₹3.75L, Services/Business cap ₹1.25L
    maxCap = sec.includes("service") || sec.includes("business") ? 125000 : 375000;
    ownContributionPct = isSpecialCategory ? 5 : 10;
    const rawSubsidy = (cost * percentage) / 100;
    const subsidyAmount = Math.round(Math.min(rawSubsidy, maxCap));

    return {
      scheme: "UYEGP",
      subsidyPercentage: 25,
      subsidyAmount,
      eligibleProjectCost: cost,
      ownContributionPct,
      ownContributionAmount: Math.round((cost * ownContributionPct) / 100),
      bankLoanAmount: Math.max(0, cost - subsidyAmount - Math.round((cost * ownContributionPct) / 100)),
      maxCap,
      description: `25% Subsidy (Max ₹${(maxCap / 100000).toFixed(2)}L for ${sec}) under UYEGP`,
      hasSubsidy: true,
    };
  }

  if (scheme.includes("pmfme")) {
    percentage = 35;
    maxCap = 1000000; // ₹10 Lakhs cap
    ownContributionPct = 10;
    const rawSubsidy = (cost * percentage) / 100;
    const subsidyAmount = Math.round(Math.min(rawSubsidy, maxCap));

    return {
      scheme: "PMFME",
      subsidyPercentage: 35,
      subsidyAmount,
      eligibleProjectCost: cost,
      ownContributionPct,
      ownContributionAmount: Math.round((cost * ownContributionPct) / 100),
      bankLoanAmount: Math.max(0, cost - subsidyAmount - Math.round((cost * ownContributionPct) / 100)),
      maxCap,
      description: "35% Credit-linked Capital Subsidy (Max ₹10 Lakhs) under PMFME",
      hasSubsidy: true,
    };
  }

  if (scheme.includes("mudra")) {
    return {
      scheme: "MUDRA",
      subsidyPercentage: 0,
      subsidyAmount: 0,
      eligibleProjectCost: cost,
      ownContributionPct: 10,
      ownContributionAmount: Math.round(cost * 0.1),
      bankLoanAmount: Math.round(cost * 0.9),
      maxCap: 0,
      description: "Collateral-free institutional loan up to ₹10-20L (No Capital Subsidy)",
      hasSubsidy: false,
    };
  }

  // Generic fallback if scheme unknown
  return {
    scheme: schemeName || "General",
    subsidyPercentage: 0,
    subsidyAmount: 0,
    eligibleProjectCost: cost,
    ownContributionPct: 10,
    ownContributionAmount: Math.round(cost * 0.1),
    bankLoanAmount: Math.round(cost * 0.9),
    maxCap: 0,
    description: "Standard MSME Loan (No specific subsidy applied)",
    hasSubsidy: false,
  };
};

/**
 * Break-even point calculation
 * Fixed Costs / (Selling Price per Unit - Variable Cost per Unit)
 * Or via Contribution Margin: Fixed Costs / Contribution Margin Ratio
 */
export const calculateBreakEven = (fixedCostsAnnual, annualRevenue, variableCostsAnnual) => {
  const FC = Number(fixedCostsAnnual) || 0;
  const Rev = Number(annualRevenue) || 0;
  const VC = Number(variableCostsAnnual) || 0;

  if (Rev <= 0) {
    return {
      breakEvenRevenue: 0,
      breakEvenUnits: 0,
      breakEvenMonths: 0,
      marginOfSafety: 0,
      contributionMarginRatio: 0,
    };
  }

  const contributionMargin = Rev - VC;
  const cmRatio = contributionMargin > 0 ? contributionMargin / Rev : 0;
  const breakEvenRevenue = cmRatio > 0 ? Math.round(FC / cmRatio) : 0;
  const breakEvenMonths = Rev > 0 ? Number(((breakEvenRevenue / Rev) * 12).toFixed(1)) : 0;
  const marginOfSafety = Rev > breakEvenRevenue ? Number((((Rev - breakEvenRevenue) / Rev) * 100).toFixed(1)) : 0;

  return {
    breakEvenRevenue,
    breakEvenMonths,
    marginOfSafety,
    contributionMarginRatio: Number((cmRatio * 100).toFixed(1)),
  };
};

/**
 * Debt Service Coverage Ratio (DSCR)
 * Formula: Net Operating Income / Total Debt Service (Principal + Interest)
 */
export const calculateDSCR = (annualNetOperatingIncome, annualDebtService) => {
  const NOI = Number(annualNetOperatingIncome) || 0;
  const DS = Number(annualDebtService) || 0;

  if (DS <= 0) return { dscr: 99, rating: "Excellent", status: "No Debt", color: "emerald" };

  const dscr = Number((NOI / DS).toFixed(2));
  let rating = "Healthy";
  let color = "emerald";

  if (dscr < 1.0) {
    rating = "Critical";
    color = "rose";
  } else if (dscr < 1.25) {
    rating = "Risky";
    color = "amber";
  } else if (dscr >= 1.5) {
    rating = "Strong";
    color = "emerald";
  }

  return { dscr, rating, color };
};

/**
 * Payback Period calculation
 * Initial Investment / Annual Net Cash Flow
 */
export const calculatePaybackPeriod = (initialInvestment, annualNetCashFlow) => {
  const inv = Number(initialInvestment) || 0;
  const cashFlow = Number(annualNetCashFlow) || 0;

  if (cashFlow <= 0 || inv <= 0) return { years: 0, months: 0, formatted: "N/A" };

  const totalYears = inv / cashFlow;
  const years = Math.floor(totalYears);
  const months = Math.round((totalYears - years) * 12);

  return {
    totalYears: Number(totalYears.toFixed(1)),
    years,
    months,
    formatted: years > 0 ? `${years} Yr ${months > 0 ? `${months} Mo` : ""}`.trim() : `${months} Months`,
  };
};

/**
 * Enterprise Viability Score (0 - 100)
 * Evaluates capital adequacy, market demand, margin safety, DSCR, and payback.
 */
export const calculateViabilityScore = ({
  dscr = 1.5,
  marginOfSafety = 20,
  paybackYears = 3,
  demandScore = 80,
  promoterContributionPct = 10,
}) => {
  let score = 0;

  // 1. DSCR (Max 30 pts)
  if (dscr >= 1.75) score += 30;
  else if (dscr >= 1.5) score += 25;
  else if (dscr >= 1.25) score += 18;
  else if (dscr >= 1.0) score += 10;

  // 2. Margin of Safety (Max 20 pts)
  if (marginOfSafety >= 30) score += 20;
  else if (marginOfSafety >= 20) score += 15;
  else if (marginOfSafety >= 10) score += 10;
  else if (marginOfSafety > 0) score += 5;

  // 3. Payback Period (Max 20 pts)
  if (paybackYears > 0 && paybackYears <= 2) score += 20;
  else if (paybackYears <= 3.5) score += 15;
  else if (paybackYears <= 5) score += 10;
  else if (paybackYears > 5) score += 5;

  // 4. Market Demand Score (Max 20 pts)
  score += Math.round((Math.min(100, demandScore) / 100) * 20);

  // 5. Promoter Contribution (Max 10 pts)
  if (promoterContributionPct >= 15) score += 10;
  else if (promoterContributionPct >= 10) score += 8;
  else if (promoterContributionPct >= 5) score += 5;

  return Math.min(100, Math.max(0, score));
};
