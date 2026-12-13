import React, { useState } from "react";
import { RotateCcw, Info, ChevronDown, ChevronUp } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  calculateLoanDetails,
  generateAmortizationSchedule,
  formatINR,
} from "../../utils/finance";

export const LoanCalculator = () => {
  const [loanAmount, setLoanAmount] = useState(350000);
  const [interestRate, setInterestRate] = useState(9.5);
  const [tenureYears, setTenureYears] = useState(5);
  const [moratoriumMonths, setMoratoriumMonths] = useState(3);
  const [moratoriumType, setMoratoriumType] = useState("simple_paid");
  const [showSchedule, setShowSchedule] = useState(false);

  const loanDetails = calculateLoanDetails({
    principal: loanAmount,
    annualInterestRate: interestRate,
    tenureYears,
    moratoriumMonths,
    moratoriumType,
  });

  const amortizationSchedule = generateAmortizationSchedule(loanAmount, interestRate, tenureYears);

  const comparisons = [3, 5, 7].map((yr) => {
    const details = calculateLoanDetails({
      principal: loanAmount,
      annualInterestRate: interestRate,
      tenureYears: yr,
      moratoriumMonths,
      moratoriumType,
    });
    return { years: yr, emi: details.monthlyEMI, totalInterest: details.totalInterest, totalRepay: details.totalRepayment };
  });

  const pieData = [
    { name: "Principal", value: loanAmount, color: "#0f172a" },
    { name: "Total Interest", value: loanDetails.totalInterest, color: "#f59e0b" },
  ];

  const reset = () => {
    setLoanAmount(350000);
    setInterestRate(9.5);
    setTenureYears(5);
    setMoratoriumMonths(3);
    setMoratoriumType("simple_paid");
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">EMI Calculator</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Reducing-balance EMI with moratorium support. Formula: EMI = P × r × (1+r)ⁿ / ((1+r)ⁿ - 1)
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Panel */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Loan Parameters</h2>
            <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              Reducing Balance
            </span>
          </div>

          {/* Principal */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Loan Amount (P)</label>
              <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">{formatINR(loanAmount)}</span>
            </div>
            <input
              type="range" min="20000" max="5000000" step="10000"
              value={loanAmount}
              onChange={(e) => setLoanAmount(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-slate-400">
              <span>₹20,000</span><span>₹50,00,000</span>
            </div>
          </div>

          {/* Interest Rate */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Annual Interest Rate (r)</label>
              <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">{interestRate}% p.a.</span>
            </div>
            <input
              type="range" min="1" max="24" step="0.25"
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-slate-400">
              <span>5% (PM Vishwakarma)</span><span>9.5% (PSL)</span><span>18%+</span>
            </div>
          </div>

          {/* Tenure */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Repayment Tenure (n)</label>
              <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                {tenureYears} Yrs ({tenureYears * 12} EMIs)
              </span>
            </div>
            <input
              type="range" min="1" max="15" step="1"
              value={tenureYears}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              className="w-full"
            />
          </div>

          {/* Moratorium */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Moratorium Grace Period</label>
              <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{moratoriumMonths} Months</span>
            </div>
            <input
              type="range" min="0" max="12" step="1"
              value={moratoriumMonths}
              onChange={(e) => setMoratoriumMonths(Number(e.target.value))}
              className="w-full"
            />
            {moratoriumMonths > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 block">Moratorium Treatment:</span>
                <div className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" name="morType" value="simple_paid"
                      checked={moratoriumType === "simple_paid"}
                      onChange={(e) => setMoratoriumType(e.target.value)}
                      className="accent-emerald-600" />
                    <span>Paid as simple interest ({formatINR(loanDetails.moratoriumInterest)})</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" name="morType" value="capitalized"
                      checked={moratoriumType === "capitalized"}
                      onChange={(e) => setMoratoriumType(e.target.value)}
                      className="accent-emerald-600" />
                    <span>Capitalized into principal</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={reset}
            className="w-full py-2.5 px-4 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center space-x-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset to Defaults</span>
          </button>
        </div>

        {/* Output Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* EMI Hero */}
          <div className="bg-slate-900 p-7 rounded-2xl text-white shadow-xl border border-slate-800">
            <p className="text-sm text-slate-400 uppercase tracking-wide mb-1">Monthly EMI</p>
            <div className="text-5xl font-bold text-white mt-1">
              {formatINR(loanDetails.monthlyEMI)}
              <span className="text-lg font-normal text-slate-400 ml-2">/ month</span>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-4 pt-5 border-t border-slate-800">
              <div>
                <p className="text-xs text-slate-400">Principal Borrowed</p>
                <p className="text-lg font-bold text-white mt-0.5">{formatINR(loanAmount)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Total Interest</p>
                <p className="text-lg font-bold text-amber-400 mt-0.5">{formatINR(loanDetails.totalInterest)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Total Repayment</p>
                <p className="text-lg font-bold text-emerald-400 mt-0.5">{formatINR(loanDetails.totalRepayment)}</p>
              </div>
            </div>
          </div>

          {/* Charts + Comparison Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Repayment Pie */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Repayment Breakdown</h3>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatINR(v)} contentStyle={{ fontSize: "12px", borderRadius: "8px" }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {pieData.map((d, i) => (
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

            {/* Tenure Comparison */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Tenure Comparison</h3>
              <div className="space-y-3">
                {comparisons.map((c) => {
                  const isActive = c.years === tenureYears;
                  return (
                    <button
                      key={c.years}
                      onClick={() => setTenureYears(c.years)}
                      className={`w-full p-3 rounded-xl border text-left transition-all ${
                        isActive
                          ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40"
                          : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className={`text-sm font-semibold ${isActive ? "text-emerald-700 dark:text-emerald-300" : "text-slate-700 dark:text-slate-200"}`}>
                          {c.years} Years
                        </span>
                        <span className={`text-sm font-bold ${isActive ? "text-emerald-700 dark:text-emerald-300" : "text-slate-900 dark:text-white"}`}>
                          {formatINR(c.emi)}/mo
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-slate-400 mt-1">
                        <span>Interest: {formatINR(c.totalInterest)}</span>
                        <span>Total: {formatINR(c.totalRepay)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Amortization Toggle */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <button
              onClick={() => setShowSchedule(!showSchedule)}
              className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <span className="text-sm font-semibold text-slate-900 dark:text-white">Full Amortization Schedule</span>
              {showSchedule ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {showSchedule && (
              <div className="px-5 pb-5">
                <div className="max-h-64 overflow-y-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium sticky top-0">
                      <tr>
                        <th className="py-2.5 px-2">Month</th>
                        <th className="py-2.5 px-2">EMI</th>
                        <th className="py-2.5 px-2 text-emerald-600">Principal</th>
                        <th className="py-2.5 px-2 text-amber-600">Interest</th>
                        <th className="py-2.5 px-2">Remaining</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                      {amortizationSchedule.map((row) => (
                        <tr key={row.month} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-2 px-2 font-medium text-slate-900 dark:text-white">Mo {row.month}</td>
                          <td className="py-2 px-2">{formatINR(row.emi)}</td>
                          <td className="py-2 px-2 text-emerald-600">{formatINR(row.principalPaid)}</td>
                          <td className="py-2 px-2 text-amber-600">{formatINR(row.interestPaid)}</td>
                          <td className="py-2 px-2 font-semibold">{formatINR(row.remainingBalance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start space-x-2 text-sm text-slate-500 dark:text-slate-400">
            <Info className="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
            <span>Standard reducing-balance formula applied across all RuralBiz AI modules for consistent financial integrity.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoanCalculator;
