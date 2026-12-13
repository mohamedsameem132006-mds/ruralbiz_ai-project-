/**
 * Standardized Financial & Deterministic EMI Calculation Utilities
 * 
 * STANDARD REDUCING-BALANCE FORMULA:
 * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * Where:
 * P = Principal loan amount
 * r = Monthly interest rate (annualRate / 12 / 100)
 * n = Total number of monthly instalments (tenureYears * 12)
 * 
 * Strict Requirement: AI/UI must never guess or fabricate interest rates or mathematical projections.
 */

/**
 * Calculate deterministic monthly reducing-balance EMI
 */
export const calculateEMI = (principal, annualInterestRate, tenureYears) => {
  const P = Number(principal) || 0;
  const annualR = Number(annualInterestRate) || 0;
  const t = Number(tenureYears) || 1;
  const n = t * 12;

  if (P <= 0 || n <= 0) return 0;
  if (annualR <= 0) return Math.round(P / n);

  const r = annualR / 12 / 100;
  const compound = Math.pow(1 + r, n);
  const emi = (P * r * compound) / (compound - 1);
  return Math.round(emi);
};

/**
 * Computes complete loan metrics and expected closure dates
 */
export const calculateLoanDetails = ({
  principal,
  annualInterestRate,
  tenureYears,
  moratoriumMonths = 0,
  moratoriumType = "simple_paid",
  startDate = new Date(),
}) => {
  const P = Number(principal) || 0;
  const rate = Number(annualInterestRate) || 0;
  const tenure = Number(tenureYears) || 1;
  const morMonths = Number(moratoriumMonths) || 0;
  const totalEmiMonths = tenure * 12;

  // Moratorium simple interest calculation
  const monthlyRate = rate / 12 / 100;
  const moratoriumInterest = morMonths > 0 ? P * monthlyRate * morMonths : 0;

  // If interest is capitalized, it is added to the principal before EMI starts
  const effectivePrincipal =
    moratoriumType === "capitalized" && morMonths > 0
      ? P + moratoriumInterest
      : P;

  const emi = calculateEMI(effectivePrincipal, rate, tenure);
  const totalEmiRepayment = emi * totalEmiMonths;
  const totalRepayment =
    moratoriumType === "simple_paid"
      ? totalEmiRepayment + moratoriumInterest
      : totalEmiRepayment;

  const totalInterest = Math.max(0, totalRepayment - P);

  // Compute Loan Closure Date
  const closureDate = new Date(startDate);
  closureDate.setMonth(closureDate.getMonth() + morMonths + totalEmiMonths);
  const closureDateFormatted = closureDate.toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });

  return {
    originalPrincipal: P,
    effectivePrincipal: Math.round(effectivePrincipal),
    annualRate: rate,
    tenureYears: tenure,
    tenureMonths: totalEmiMonths,
    moratoriumMonths: morMonths,
    moratoriumInterest: Math.round(moratoriumInterest),
    moratoriumType,
    monthlyEMI: emi,
    totalPrincipal: P,
    totalInterest: Math.round(totalInterest),
    totalRepayment: Math.round(totalRepayment),
    closureDate: closureDateFormatted,
  };
};

/**
 * Generate full month-by-month deterministic amortization schedule
 */
export const generateAmortizationSchedule = (principal, annualRate, tenureYears) => {
  const P = Number(principal) || 0;
  const rate = Number(annualRate) || 0;
  const tenure = Number(tenureYears) || 1;
  const n = tenure * 12;
  const r = rate / 12 / 100;

  if (P <= 0 || n <= 0) return [];

  const emi = calculateEMI(P, rate, tenure);
  let balance = P;
  const schedule = [];

  for (let month = 1; month <= n; month++) {
    const interestForMonth = r > 0 ? balance * r : 0;
    const principalForMonth = Math.min(balance, emi - interestForMonth);
    balance = Math.max(0, balance - principalForMonth);

    schedule.push({
      month,
      year: Math.ceil(month / 12),
      emi,
      principalPaid: Math.round(principalForMonth),
      interestPaid: Math.round(interestForMonth),
      remainingBalance: Math.round(balance),
    });
  }

  return schedule;
};

/**
 * Dynamic Multi-Scenario Business Cash Flow & EMI Affordability Analysis
 * 
 * Computes:
 * - Conservative Scenario (-20% revenue, +10% raw material cost)
 * - Expected Baseline Scenario
 * - Optimistic Scenario (+15% revenue)
 * - Debt Service Coverage Ratio (DSCR) = Net Cash Flow / EMI
 * - Affordability Status ('Healthy' | 'Moderate' | 'Strained' | 'Insufficient Data')
 */
export const analyzeCashFlowAffordability = ({
  monthlyRevenue = 0,
  monthlyExpenses = 0,
  monthlyEMI = 0,
}) => {
  if (monthlyRevenue <= 0 || monthlyEMI < 0) {
    return {
      status: "Insufficient Verified Data",
      dscr: 0,
      scenarios: null,
    };
  }

  // Scenarios
  const scenarios = [
    {
      name: "Conservative Scenario",
      description: "-20% Revenue (Lean season) & +10% Procurement Costs",
      revenue: Math.round(monthlyRevenue * 0.8),
      expenses: Math.round(monthlyExpenses * 1.1),
      netOperatingIncome: Math.round(monthlyRevenue * 0.8 - monthlyExpenses * 1.1),
      surplusAfterEMI: Math.round(monthlyRevenue * 0.8 - monthlyExpenses * 1.1 - monthlyEMI),
      dscr:
        monthlyEMI > 0
          ? Number(((monthlyRevenue * 0.8 - monthlyExpenses * 1.1) / monthlyEMI).toFixed(2))
          : 99,
    },
    {
      name: "Expected Baseline Scenario",
      description: "Normal monthly operating target",
      revenue: monthlyRevenue,
      expenses: monthlyExpenses,
      netOperatingIncome: Math.round(monthlyRevenue - monthlyExpenses),
      surplusAfterEMI: Math.round(monthlyRevenue - monthlyExpenses - monthlyEMI),
      dscr:
        monthlyEMI > 0
          ? Number(((monthlyRevenue - monthlyExpenses) / monthlyEMI).toFixed(2))
          : 99,
    },
    {
      name: "Optimistic Scenario",
      description: "+15% Revenue (Festival / peak season)",
      revenue: Math.round(monthlyRevenue * 1.15),
      expenses: monthlyExpenses,
      netOperatingIncome: Math.round(monthlyRevenue * 1.15 - monthlyExpenses),
      surplusAfterEMI: Math.round(monthlyRevenue * 1.15 - monthlyExpenses - monthlyEMI),
      dscr:
        monthlyEMI > 0
          ? Number(((monthlyRevenue * 1.15 - monthlyExpenses) / monthlyEMI).toFixed(2))
          : 99,
    },
  ];

  const expectedDSCR = scenarios[1].dscr;
  let status = "Healthy Cash Flow";
  let statusColor = "text-emerald-700 bg-emerald-50 border-emerald-200";

  if (expectedDSCR < 1.0) {
    status = "High Risk: EMI Exceeds Net Income";
    statusColor = "text-rose-700 bg-rose-50 border-rose-200";
  } else if (expectedDSCR < 1.3) {
    status = "Moderate Strain: Tight Cushion";
    statusColor = "text-amber-700 bg-amber-50 border-amber-200";
  }

  return {
    status,
    statusColor,
    dscr: expectedDSCR,
    scenarios,
  };
};

/**
 * Format currency to Indian Rupee notation (e.g. ₹4,50,000)
 */
export const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return "₹" + num.toLocaleString("en-IN");
};
