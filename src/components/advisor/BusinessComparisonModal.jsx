import React from "react";
import { Check, X, ShieldAlert, Award, AlertCircle } from "lucide-react";
import { formatINR } from "../../utils/finance";

export const BusinessComparisonModal = ({
  ventures = [],
  selectedVentureId = null,
  onSelectVenture,
  onClose,
  ownCapital = 50000,
  districtName = "Tamil Nadu",
}) => {
  if (!ventures || ventures.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl text-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
              Multi-Venture Decision Matrix
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
              Side-by-Side Business Comparison ({ventures.length} Options)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Objective appraisal based on capital outlay, debt requirement, skill barrier, and location fit in {districtName}.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/40">
                <th className="p-3 font-bold text-slate-300 w-44">Appraisal Parameter</th>
                {ventures.map((v) => {
                  const isCurrent = v.id === selectedVentureId;
                  return (
                    <th key={v.id} className="p-3 min-w-[220px]">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                          {v.tierLabel}
                        </span>
                        <div className="text-sm font-bold text-white line-clamp-2 leading-tight">
                          {v.name}
                        </div>
                        {isCurrent && (
                          <span className="inline-block px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                            Currently Active
                          </span>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {/* Row 1: Total Investment */}
              <tr>
                <td className="p-3 font-bold text-slate-400 bg-slate-800/20">Total Investment</td>
                {ventures.map((v) => (
                  <td key={v.id} className="p-3 font-extrabold text-sm text-white">
                    {formatINR(v.totalCost)}
                  </td>
                ))}
              </tr>

              {/* Row 2: Own Capital Coverage */}
              <tr>
                <td className="p-3 font-bold text-slate-400 bg-slate-800/20">Own Capital Required</td>
                {ventures.map((v) => {
                  const needed = Math.min(ownCapital, v.totalCost);
                  const coveragePct = Math.min(100, Math.round((ownCapital / v.totalCost) * 100));
                  return (
                    <td key={v.id} className="p-3">
                      <span className="font-bold text-emerald-400">{formatINR(needed)}</span>
                      <span className="text-slate-400 text-[11px] ml-1.5 font-normal">
                        ({coveragePct}% covered)
                      </span>
                    </td>
                  );
                })}
              </tr>

              {/* Row 3: Loan Requirement */}
              <tr>
                <td className="p-3 font-bold text-slate-400 bg-slate-800/20">Required Bank Loan</td>
                {ventures.map((v) => {
                  const loan = Math.max(0, v.totalCost - ownCapital);
                  return (
                    <td key={v.id} className="p-3">
                      {loan === 0 ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold text-[10px] border border-emerald-800">
                          ₹0 (Self-Funded)
                        </span>
                      ) : (
                        <span className="font-bold text-amber-400">{formatINR(loan)}</span>
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* Row 4: Monthly Revenue Potential */}
              <tr>
                <td className="p-3 font-bold text-slate-400 bg-slate-800/20">Est. Monthly Revenue</td>
                {ventures.map((v) => (
                  <td key={v.id} className="p-3 font-semibold text-slate-200">
                    {formatINR(v.monthlyRevenueMin)} – {formatINR(v.monthlyRevenueMax)}
                  </td>
                ))}
              </tr>

              {/* Row 5: Operational Complexity */}
              <tr>
                <td className="p-3 font-bold text-slate-400 bg-slate-800/20">Skills Required</td>
                {ventures.map((v) => (
                  <td key={v.id} className="p-3 text-slate-300 leading-relaxed text-[11px]">
                    {(v.requiredSkills || []).slice(0, 2).join(", ")}
                  </td>
                ))}
              </tr>

              {/* Row 6: Key Risk */}
              <tr>
                <td className="p-3 font-bold text-slate-400 bg-slate-800/20">Primary Risk</td>
                {ventures.map((v) => (
                  <td key={v.id} className="p-3 text-rose-300 text-[11px] leading-relaxed">
                    {v.risks?.[0] || "Standard market price variations"}
                  </td>
                ))}
              </tr>

              {/* Row 7: Action */}
              <tr>
                <td className="p-3 font-bold text-slate-400 bg-slate-800/20">Action</td>
                {ventures.map((v) => (
                  <td key={v.id} className="p-3">
                    <button
                      onClick={() => {
                        onSelectVenture(v);
                        onClose();
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors cursor-pointer"
                    >
                      Select & Analyze
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer Note */}
        <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700/60 text-xs text-slate-400 flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            <strong>Scoring Criteria Note:</strong> The best business for you depends on your risk tolerance and whether you prefer immediate debt-free operation (Micro tier) versus higher-scale asset creation with bank/subsidy support (Growth tier).
          </span>
        </div>
      </div>
    </div>
  );
};

export default BusinessComparisonModal;
