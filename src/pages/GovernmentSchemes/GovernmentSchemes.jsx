import React, { useState } from "react";
import {
  Search,
  ShieldCheck,
  ExternalLink,
  CheckCircle2,
  X,
} from "lucide-react";
import { GOVERNMENT_SCHEMES_DATA } from "../../data/governmentSchemesData";
import { useLocation } from "../../context/LocationContext";
import LocationSelector from "../../components/common/LocationSelector";
import SchemeLogoBadge from "../../components/common/SchemeLogoBadge";

const SCHEME_TYPE_COLORS = {
  "Capital Subsidy": "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
  "Credit Guarantee": "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800",
  "Interest Subsidy": "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800",
  "Direct Loan": "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
  "default": "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
};

const getSchemeTypeColor = (schemeType) => {
  for (const key of Object.keys(SCHEME_TYPE_COLORS)) {
    if (schemeType && schemeType.includes(key)) return SCHEME_TYPE_COLORS[key];
  }
  return SCHEME_TYPE_COLORS["default"];
};

export const GovernmentSchemes = () => {
  const { selectedLocation } = useLocation();
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sectorFilter, setSectorFilter] = useState("all");
  const [selectedScheme, setSelectedScheme] = useState(null);

  const sectors = [
    "Manufacturing", "Services", "Agro-Processing", "Food Processing",
    "Textile", "Coir", "Retail", "Automobile Workshop", "Traditional Artisans",
  ];

  const filteredSchemes = GOVERNMENT_SCHEMES_DATA.filter((s) => {
    if (activeCategory !== "all" && s.category !== activeCategory) return false;
    if (sectorFilter !== "all" && !s.sectors.includes(sectorFilter)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (
        !s.name.toLowerCase().includes(q) &&
        !(s.abbreviation || "").toLowerCase().includes(q) &&
        !s.department.toLowerCase().includes(q) &&
        !(s.subsidyDescription || "").toLowerCase().includes(q)
      )
        return false;
    }
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Government Schemes</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Verified Tamil Nadu state and central MSME schemes with official department portals.
        </p>
      </div>

      <LocationSelector />

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Category Tabs */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 gap-1">
          {[
            { key: "all", label: `All (${GOVERNMENT_SCHEMES_DATA.length})` },
            { key: "state", label: "Tamil Nadu State" },
            { key: "central", label: "Central Govt" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveCategory(key)}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${
                activeCategory === key
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm font-semibold"
                  : "hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Search & Sector */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="w-full sm:w-auto py-2 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Sectors</option>
            {sectors.map((sec) => <option key={sec} value={sec}>{sec}</option>)}
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search scheme, ministry..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Showing <strong>{filteredSchemes.length}</strong> scheme{filteredSchemes.length !== 1 ? "s" : ""}
      </p>

      {/* Schemes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredSchemes.map((scheme) => (
          <div
            key={scheme.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-200 dark:hover:border-emerald-700 transition-all p-6 flex flex-col justify-between space-y-4"
          >
            {/* Identity Block */}
            <div className="flex items-start space-x-4">
              <SchemeLogoBadge
                abbreviation={scheme.abbreviation}
                category={scheme.category}
                department={scheme.department}
                size="md"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                      scheme.category === "state"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
                        : "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800"
                    }`}
                  >
                    {scheme.government}
                  </span>
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{scheme.verificationStatus}</span>
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">{scheme.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate">{scheme.department}</p>
              </div>
            </div>

            {/* Financial Details */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 space-y-2.5 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400">Type</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getSchemeTypeColor(scheme.schemeType)}`}>
                  {scheme.schemeType}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400">Project Cap</span>
                <span className="font-semibold text-slate-900 dark:text-white">{scheme.maxProjectCost}</span>
              </div>
              <div className="flex justify-between items-start pt-1 border-t border-slate-200 dark:border-slate-700">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">Benefit</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-300 text-right max-w-[55%]">
                  {scheme.subsidyDescription}
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Verified: {scheme.lastVerifiedDate}</span>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setSelectedScheme(scheme)}
                  className="text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline"
                >
                  Full Details
                </button>
                <a
                  href={scheme.officialSource}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-sm font-medium shadow-sm"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredSchemes.length === 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <p className="text-slate-500 dark:text-slate-400">No schemes match your current filters. Try clearing the search or sector filter.</p>
        </div>
      )}

      {/* Scheme Detail Modal */}
      {selectedScheme && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 space-y-5">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <SchemeLogoBadge
                  abbreviation={selectedScheme.abbreviation}
                  category={selectedScheme.category}
                  department={selectedScheme.department}
                  size="md"
                />
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">{selectedScheme.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{selectedScheme.department}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedScheme(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Verification */}
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl space-y-1">
              <div className="font-semibold flex items-center space-x-2 text-emerald-800 dark:text-emerald-300 text-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Official Government Reference</span>
              </div>
              <p className="text-sm text-emerald-800 dark:text-emerald-300">{selectedScheme.sourceDocRef}</p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400">
                Last Verified: {selectedScheme.lastVerifiedDate} · {selectedScheme.districtCoverage}
              </p>
            </div>

            {/* Interest Rate */}
            <div className="p-4 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 rounded-xl space-y-1">
              <div className="font-semibold text-indigo-900 dark:text-indigo-200 text-sm uppercase tracking-wide">
                Interest Rate & Terms
              </div>
              <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">{selectedScheme.interestRateRule}</p>
              <p className="text-sm text-indigo-700 dark:text-indigo-300 mt-1">{selectedScheme.officialInterestRateNote}</p>
            </div>

            {/* Eligibility */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Eligibility Criteria</h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{selectedScheme.applicantEligibility}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                * Location: {selectedScheme.ruralUrbanConditions}
              </p>
            </div>

            {/* Required Documents */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Required Documents</h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedScheme.requiredDocuments.map((doc, i) => (
                  <li key={i} className="flex items-center space-x-2 p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Application Procedure */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">How to Apply</h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{selectedScheme.applicationProcedure}</p>
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">Zero intermediary charges</span>
              <a
                href={selectedScheme.officialSource}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl shadow-md"
              >
                <span>Visit Official Portal</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GovernmentSchemes;
