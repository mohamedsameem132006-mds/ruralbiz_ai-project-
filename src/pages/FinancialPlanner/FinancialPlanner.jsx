import React, { useState } from "react";
import {
  Calculator,
  Printer,
  AlertCircle,
  TrendingUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  calculateLoanDetails,
  generateAmortizationSchedule,
  formatINR,
} from "../../utils/financialCalculations";
import { useLocation } from "../../context/LocationContext";
import LocationSelector from "../../components/common/LocationSelector";

export const FinancialPlanner = () => {
  const { selectedLocation } = useLocation();

  const [businessName, setBusinessName] = useState("Agro Processing & Packaging Unit");
  const [sector, setSector] = useState("Food Processing & Value Addition");
  const [totalCost, setTotalCost] = useState(800000);
  const [capexPct, setCapexPct] = useState(65);
  const [ownContributionPct, setOwnContributionPct] = useState(15);
  const [schemeSelected, setSchemeSelected] = useState("needs");
  const [customSubsidyPct, setCustomSubsidyPct] = useState(25);
  const [tenureYears, setTenureYears] = useState(5);
  const [annualRate, setAnnualRate] = useState(9.5);
  const [expectedMonthlyRevenue, setExpectedMonthlyRevenue] = useState(220000);
  const [expectedMonthlyOpex, setExpectedMonthlyOpex] = useState(140000);
  const [showAmortization, setShowAmortization] = useState(false);

  const SCHEME_PRESETS = {
    needs: { name: "TN NEEDS (25% Subsidy)", pct: 25, maxSubsidy: 7500000, desc: "25% capital subsidy up to ₹75L + 3% interest subvention." },
    uyegp: { name: "TN UYEGP (25% Subsidy)", pct: 25, maxSubsidy: 375000, desc: "25% subsidy for micro enterprises up to ₹3.75L." },
    pmegp: { name: "PMEGP Rural (35% Subsidy)", pct: 35, maxSubsidy: 1750000, desc: "35% margin money subsidy for rural/special category." },
    none: { name: "Commercial / No Subsidy", pct: 0, maxSubsidy: 0, desc: "Full commercial bank financing without subsidy." },
  };

  const handleSchemeChange = (key) => {
    setSchemeSelected(key);
    setCustomSubsidyPct(SCHEME_PRESETS[key].pct);
  };

  const capexAmount = Math.round((totalCost * capexPct) / 100);
  const workingCapAmount = totalCost - capexAmount;
  const ownContribution = Math.round((totalCost * ownContributionPct) / 100);
  const rawSubsidy = Math.round((totalCost * customSubsidyPct) / 100);
  const maxSubsidyCap = SCHEME_PRESETS[schemeSelected]?.maxSubsidy || 0;
  const subsidyAmount = schemeSelected === "none" ? 0 : Math.min(rawSubsidy, maxSubsidyCap);
  const loanRequired = Math.max(0, totalCost - ownContribution - subsidyAmount);

  const loanDetails = calculateLoanDetails({
    principal: loanRequired,
    annualInterestRate: annualRate,
    tenureYears,
    moratoriumMonths: 3,
    moratoriumType: "simple_paid",
  });

  const amortizationSchedule = generateAmortizationSchedule(loanRequired, annualRate, tenureYears) || [];

  const monthlyEmi = loanDetails.monthlyEMI || 0;
  const monthlyOperatingProfit = expectedMonthlyRevenue - expectedMonthlyOpex;
  const monthlyNetCashFlow = monthlyOperatingProfit - monthlyEmi;
  const dscr = monthlyEmi > 0 ? (monthlyOperatingProfit / monthlyEmi).toFixed(2) : "N/A";
  const breakEvenMonths = monthlyOperatingProfit > 0 ? Math.ceil(totalCost / monthlyOperatingProfit) : 0;

  const isHealthyDSCR = Number(dscr) >= 1.5;
  const isMarginalDSCR = Number(dscr) >= 1.2 && Number(dscr) < 1.5;

  // Chart data
  const fundingPieData = [
    { name: "Own Contribution", value: ownContribution, color: "#059669" },
    { name: "Govt Subsidy", value: subsidyAmount, color: "#0ea5e9" },
    { name: "Bank Loan", value: loanRequired, color: "#0f172a" },
  ].filter((d) => d.value > 0);

  const cashFlowBarData = [
    { name: "Revenue", value: expectedMonthlyRevenue, fill: "#059669" },
    { name: "Expenses", value: expectedMonthlyOpex, fill: "#ef4444" },
    { name: "EMI", value: monthlyEmi, fill: "#f59e0b" },
    { name: "Net Cash", value: Math.max(0, monthlyNetCashFlow), fill: "#0ea5e9" },
  ];

  const dscrColor = isHealthyDSCR
    ? "bg-emerald-100 text-emerald-800 border-emerald-200"
    : isMarginalDSCR
    ? "bg-amber-100 text-amber-800 border-amber-200"
    : "bg-rose-100 text-rose-800 border-rose-200";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Financial Planner</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            MSME loan structuring with reducing-balance EMI and official TN subsidy rules.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-sm font-medium shadow-sm print:hidden"
        >
          <Printer className="w-4 h-4" />
          <span>Print Plan</span>
        </button>
      </div>

      <LocationSelector compact={true} />

      {/* Primary Metrics — always visible */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: "Project Cost", value: formatINR(totalCost), color: "text-slate-900 dark:text-white" },
          { label: "Own Contribution", value: formatINR(ownContribution), color: "text-emerald-600 dark:text-emerald-400" },
          { label: "Subsidy (Est.)", value: formatINR(subsidyAmount), color: "text-sky-600 dark:text-sky-400" },
          { label: "Bank Loan", value: formatINR(loanRequired), color: "text-slate-900 dark:text-white" },
          { label: "Monthly EMI", value: formatINR(monthlyEmi), color: "text-purple-600 dark:text-purple-400" },
          { label: "Total Interest", value: formatINR(loanDetails.totalInterest), color: "text-amber-600 dark:text-amber-400" },
        ].map((m, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{m.label}</p>
            <p className={`text-lg font-bold ${m.color}`}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Panel */}
        <div className="lg:col-span-5 space-y-5">
          {/* Project Inputs */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
              Project Capital Outlay
            </h2>

            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">Enterprise Name</label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">Business Sector</label>
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
              >
                <option value="Food Processing & Value Addition">Food Processing & Milling</option>
                <option value="Textiles & Garment Ancillary">Textiles & Garment Ancillary</option>
                <option value="Dairy & Livestock Infrastructure">Dairy & Livestock</option>
                <option value="Coir & Agro Biomass Byproducts">Coir & Agro Biomass</option>
                <option value="Light Engineering & Fabrication">Light Engineering & Fabrication</option>
                <option value="Rural Retail & Cold Storage Mart">Rural Retail & Cold Storage</option>
              </select>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Total Project Cost</label>
                <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">{formatINR(totalCost)}</span>
              </div>
              <input
                type="range" min="100000" max="5000000" step="50000"
                value={totalCost}
                onChange={(e) => setTotalCost(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-slate-400">
                <span>₹1 Lakh</span><span>₹25 Lakh</span><span>₹50 Lakh</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Machinery / CapEx ({capexPct}%)</label>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{formatINR(capexAmount)}</span>
              </div>
              <input type="range" min="40" max="85" step="5" value={capexPct}
                onChange={(e) => setCapexPct(Number(e.target.value))} className="w-full" />
              <div className="flex justify-between text-xs text-slate-400">
                <span>Machinery: {formatINR(capexAmount)}</span>
                <span>Working Cap: {formatINR(workingCapAmount)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Own Margin ({ownContributionPct}%)</label>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{formatINR(ownContribution)}</span>
              </div>
              <input type="range" min="5" max="40" step="5" value={ownContributionPct}
                onChange={(e) => setOwnContributionPct(Number(e.target.value))} className="w-full" />
              <p className="text-xs text-slate-400">Min 5% for special categories, 10% general under TN MSME rules.</p>
            </div>
          </div>

          {/* Scheme & Loan Terms */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
              Subsidy Scheme & Loan Terms
            </h2>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">Select Scheme</label>
              <div className="space-y-2">
                {Object.keys(SCHEME_PRESETS).map((key) => {
                  const item = SCHEME_PRESETS[key];
                  const isSelected = schemeSelected === key;
                  return (
                    <button
                      key={key}
                      onClick={() => handleSchemeChange(key)}
                      className={`w-full text-left p-3.5 rounded-xl border text-sm transition-all ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 font-semibold"
                          : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-slate-800 dark:text-slate-100">{item.name}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-normal mt-0.5">{item.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <label className="text-slate-700 dark:text-slate-300">Interest Rate</label>
                  <span className="font-bold text-slate-900 dark:text-white">{annualRate}%</span>
                </div>
                <input type="range" min="6.5" max="14.5" step="0.25" value={annualRate}
                  onChange={(e) => setAnnualRate(Number(e.target.value))} className="w-full" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <label className="text-slate-700 dark:text-slate-300">Tenure</label>
                  <span className="font-bold text-slate-900 dark:text-white">{tenureYears} Yrs</span>
                </div>
                <input type="range" min="2" max="8" step="1" value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))} className="w-full" />
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Monthly Projections (DSCR)</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Expected Revenue /Mo</label>
                  <input type="number" value={expectedMonthlyRevenue}
                    onChange={(e) => setExpectedMonthlyRevenue(Number(e.target.value))}
                    className="w-full px-2.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-semibold text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">OpEx /Mo</label>
                  <input type="number" value={expectedMonthlyOpex}
                    onChange={(e) => setExpectedMonthlyOpex(Number(e.target.value))}
                    className="w-full px-2.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-semibold text-slate-900 dark:text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Output Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* EMI Hero Card */}
          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 text-white shadow-xl">
            <p className="text-sm text-slate-400 mb-1">Monthly EMI</p>
            <div className="text-5xl font-bold text-white mb-1">
              {formatINR(loanDetails.monthlyEMI)}
            </div>
            <p className="text-sm text-slate-400">
              {tenureYears} years · {annualRate}% p.a. · {tenureYears * 12} installments
            </p>

            <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-slate-800">
              <div>
                <p className="text-xs text-slate-400">Principal</p>
                <p className="text-base font-bold text-white mt-0.5">{formatINR(loanRequired)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Total Interest</p>
                <p className="text-base font-bold text-amber-400 mt-0.5">{formatINR(loanDetails.totalInterest)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Total Repayment</p>
                <p className="text-base font-bold text-emerald-400 mt-0.5">{formatINR(loanDetails.totalRepayment)}</p>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Funding Breakdown Pie */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Funding Breakdown</h3>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={fundingPieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {fundingPieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatINR(v)} contentStyle={{ fontSize: "12px", borderRadius: "8px" }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-3">
                {fundingPieData.map((d, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                      <span className="text-slate-600 dark:text-slate-300">{d.name}</span>
                    </div>
                    <span className="font-semibold text-slate-800 dark:text-slate-100">{formatINR(d.value)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cash Flow Bar */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Monthly Cash Flow</h3>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={cashFlowBarData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
                  <Tooltip formatter={(v) => formatINR(v)} contentStyle={{ fontSize: "12px", borderRadius: "8px" }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {cashFlowBarData.map((entry, index) => (
                      <Cell key={index} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* DSCR Viability */}
          <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${dscrColor}`}>
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-5 h-5" />
              <div>
                <p className="text-sm font-bold">
                  DSCR: {dscr} —{" "}
                  {isHealthyDSCR ? "Financially Viable" : isMarginalDSCR ? "Marginal — Improve revenue" : "High Debt Stress"}
                </p>
                <p className="text-xs opacity-80">Break-even in ~{breakEvenMonths} months. Net cash flow: {formatINR(monthlyNetCashFlow)}/mo.</p>
              </div>
            </div>
          </div>

          {/* Amortization Toggle */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <button
              onClick={() => setShowAmortization(!showAmortization)}
              className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <span className="text-sm font-semibold text-slate-900 dark:text-white">Amortization Schedule</span>
              {showAmortization ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {showAmortization && (
              <div className="px-5 pb-5">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-medium">
                        <th className="py-2.5">Month</th>
                        <th className="py-2.5">Opening</th>
                        <th className="py-2.5">EMI</th>
                        <th className="py-2.5 text-emerald-600">Principal</th>
                        <th className="py-2.5 text-amber-600">Interest</th>
                        <th className="py-2.5 text-right">Closing</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                      {amortizationSchedule.slice(0, 6).map((row) => (
                        <tr key={row.month} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-2.5 font-semibold text-slate-900 dark:text-white">Mo {row.month}</td>
                          <td className="py-2.5">{formatINR(row.remainingBalance + row.principalPaid)}</td>
                          <td className="py-2.5 font-semibold">{formatINR(row.emi)}</td>
                          <td className="py-2.5 text-emerald-600">{formatINR(row.principalPaid)}</td>
                          <td className="py-2.5 text-amber-600">{formatINR(row.interestPaid)}</td>
                          <td className="py-2.5 text-right font-semibold">{formatINR(row.remainingBalance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start space-x-2 text-xs text-slate-500 dark:text-slate-400">
                  <AlertCircle className="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
                  <span>Under TN schemes (NEEDS, UYEGP, PMEGP), subsidy is a back-ended grant adjusted after physical inspection and 2–3 year lock-in per RBI guidelines.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialPlanner;
