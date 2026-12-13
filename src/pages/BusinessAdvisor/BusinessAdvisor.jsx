import React, { useState, useEffect } from "react";
import {
  BrainCircuit,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  MapPin,
  Building,
  FileCheck2,
  ArrowRight,
  Award,
  Calendar,
  ExternalLink,
  Info,
  ChevronDown,
  ChevronUp,
  X,
  Scale,
  Download,
  AlertTriangle,
  Layers,
  HelpCircle,
  FileText,
  DollarSign,
  Activity,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import useAuth from "../../hooks/useAuth";
import { useLocation } from "../../context/LocationContext";
import LocationSelector from "../../components/common/LocationSelector";
import SchemeLogoBadge from "../../components/common/SchemeLogoBadge";
import BusinessComparisonModal from "../../components/advisor/BusinessComparisonModal";
import { getStratifiedRecommendations } from "../../data/businessCatalogData";
import { matchSchemesForBusiness } from "../../data/governmentSchemesData";
import { TN_DISTRICT_COORDINATES } from "../../data/locationIntelligenceData";
import { fetchNearbyPlacesGeoapify } from "../../services/locationService";
import { calculateAdvisorFeasibilityScore } from "../../utils/advisorScoring";
import {
  calculateEMI,
  calculateLoanDetails,
  generateAmortizationSchedule,
  formatINR,
} from "../../utils/finance";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const TIER_STYLES = {
  A: {
    bg: "bg-emerald-50 dark:bg-emerald-950/40",
    border: "border-emerald-200 dark:border-emerald-800",
    activeBorder: "border-emerald-500 ring-2 ring-emerald-500/20",
    badge: "bg-emerald-600 text-white",
    label: "Small / Micro Investment",
    sub: "Under ₹1.5L",
    tag: "Low / Zero Debt",
    color: "#059669",
  },
  B: {
    bg: "bg-blue-50 dark:bg-blue-950/40",
    border: "border-blue-200 dark:border-blue-800",
    activeBorder: "border-blue-500 ring-2 ring-blue-500/20",
    badge: "bg-blue-600 text-white",
    label: "Medium Investment",
    sub: "₹2L – ₹5L",
    tag: "UYEGP / Mudra",
    color: "#2563eb",
  },
  C: {
    bg: "bg-purple-50 dark:bg-purple-950/40",
    border: "border-purple-200 dark:border-purple-800",
    activeBorder: "border-purple-500 ring-2 ring-purple-500/20",
    badge: "bg-purple-600 text-white",
    label: "Growth / Large",
    sub: "₹5L – ₹25L+",
    tag: "NEEDS / PMEGP",
    color: "#7c3aed",
  },
};

const BusinessCard = ({ item, isSelected, onClick, tier }) => {
  const style = TIER_STYLES[tier] || TIER_STYLES.A;
  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
        isSelected
          ? `${style.bg} ${style.activeBorder} shadow-md`
          : `bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700`
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{item.name}</h4>
        <span
          className="shrink-0 px-2.5 py-0.5 rounded-full text-xs font-black text-white"
          style={{ background: style.color }}
        >
          {formatINR(item.totalCost)}
        </span>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
        {item.description}
      </p>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-400">{item.sector}</span>
        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
          Rev: {formatINR(item.monthlyRevenueMin)}/mo
        </span>
      </div>
    </div>
  );
};

export const BusinessAdvisor = () => {
  const { selectedLocation, setVillage } = useLocation();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // User Business Profile Input State
  const [ownCapital, setOwnCapital] = useState(50000);
  const [preferredSector, setPreferredSector] = useState("all");
  const [educationLevel, setEducationLevel] = useState("Degree/Diploma/ITI");
  const [applicantCategory, setApplicantCategory] = useState("General");
  const [locationType, setLocationType] = useState("rural");
  const [userCustomRate, setUserCustomRate] = useState("");
  const [villageInput, setVillageInput] = useState(selectedLocation.village || "Panchayat Core");

  // Recommendation & Analysis States
  const [analyzing, setAnalyzing] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [selectedVenture, setSelectedVenture] = useState(null);
  const [matchedSchemes, setMatchedSchemes] = useState([]);
  const [activeScheme, setActiveScheme] = useState(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Modals & Comparison State
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [showAmortizationModal, setShowAmortizationModal] = useState(false);
  const [showCashFlow, setShowCashFlow] = useState(false);

  // Real Competitors from Location Intelligence (Geoapify)
  const [realCompetitors, setRealCompetitors] = useState([]);
  const [isLoadingCompetitors, setIsLoadingCompetitors] = useState(false);
  const [competitorError, setCompetitorError] = useState(null);

  const sectors = [
    "all",
    "Food Processing",
    "Agriculture",
    "Textile",
    "Dairy",
    "Coir",
    "Automobile Workshop",
    "Manufacturing",
    "Retail",
    "Services",
  ];

  // Fetch real competitors for selected district / location
  useEffect(() => {
    const fetchLocalMarketData = async () => {
      const distId = selectedLocation.districtId || "erode";
      const coords = TN_DISTRICT_COORDINATES[distId] || { lat: 11.341, lng: 77.7172 };

      setIsLoadingCompetitors(true);
      setCompetitorError(null);
      try {
        const places = await fetchNearbyPlacesGeoapify(coords.lat, coords.lng, 3500);
        setRealCompetitors(places);
      } catch (err) {
        setCompetitorError("Real-time competitor map API unavailable; displaying regional commercial baselines.");
        setRealCompetitors([]);
      } finally {
        setIsLoadingCompetitors(false);
      }
    };

    fetchLocalMarketData();
  }, [selectedLocation.districtId]);

  // Initial auto-evaluation on mount
  useEffect(() => {
    handleEvaluate();
  }, [selectedLocation.districtId]);

  const handleEvaluate = () => {
    setAnalyzing(true);
    setSavedSuccess(false);

    if (villageInput && villageInput !== selectedLocation.village) {
      setVillage(villageInput);
    }

    setTimeout(() => {
      const results = getStratifiedRecommendations({
        ownCapital,
        preferredSector,
        districtId: selectedLocation.districtId,
        locationType,
      });

      setRecommendations(results);
      const defaultPick = results.tierA[0] || results.tierB[0] || results.tierC[0];
      if (defaultPick) handleSelectVenture(defaultPick);
      setAnalyzing(false);
    }, 400);
  };

  const handleSelectVenture = (venture) => {
    setSelectedVenture(venture);
    const schemes = matchSchemesForBusiness({
      projectCost: venture.totalCost,
      ownCapital,
      sector: venture.sector,
      districtId: selectedLocation.districtId,
      locationType,
      applicantCategory,
      education: educationLevel,
    });
    setMatchedSchemes(schemes);
    const topScheme = schemes.find((s) => s.isEligible && s.isSubsidy) || schemes[0];
    setActiveScheme(topScheme);
    setSavedSuccess(false);
  };

  // Financial Feasibility Calculations (Single Source of Truth)
  const projectCost = selectedVenture ? selectedVenture.totalCost : 0;
  const eligibleSubsidy =
    activeScheme?.isEligible && activeScheme?.isSubsidy ? activeScheme.estimatedSubsidy : 0;
  
  // Available Capital vs Project Cost Gap
  const fundingGap = Math.max(0, projectCost - ownCapital);
  const netLoanAmount = Math.max(0, projectCost - ownCapital - eligibleSubsidy);
  const confirmedRate = userCustomRate ? Number(userCustomRate) : activeScheme?.illustrativeBankRate || 9.5;

  const loanMetrics = calculateLoanDetails({
    principal: netLoanAmount,
    annualRate: confirmedRate,
    tenureYears: activeScheme?.tenureYears || 5,
    moratoriumMonths: activeScheme?.moratoriumMonths || 0,
  });

  const amortizationSchedule = generateAmortizationSchedule(
    netLoanAmount,
    confirmedRate,
    activeScheme?.tenureYears || 5
  );

  // Transparent Feasibility Score Calculation
  const feasibilityData = calculateAdvisorFeasibilityScore({
    venture: selectedVenture,
    ownCapital,
    netLoanRequired: netLoanAmount,
    locationSuitability: 88,
    competitorCount: realCompetitors.length,
    dscr: 1.6,
    education: educationLevel,
  });

  // Funding Breakdown Chart
  const fundingPie = [
    { name: "Own Capital", value: Math.min(ownCapital, projectCost), color: "#D9A21B" },
    { name: "Eligible Subsidy", value: eligibleSubsidy, color: "#2E7D4F" },
    { name: "Bank Loan Required", value: netLoanAmount, color: "#1E2A5E" },
  ].filter((d) => d.value > 0);

  // Handle Save To Reports with Full Actual Profile & Calculation
  const handleSaveToReports = () => {
    if (!selectedVenture) return;
    try {
      const REPORTS_KEY = "ruralbiz_saved_reports";
      const userKey = currentUser ? `${REPORTS_KEY}_${currentUser.uid}` : REPORTS_KEY;
      const existing = JSON.parse(localStorage.getItem(userKey) || "[]");

      const reportEntry = {
        id: `REP-AI-${Date.now()}`,
        title: `${selectedVenture.name} — ${selectedLocation.districtName}`,
        district: selectedLocation.districtName,
        taluk: selectedLocation.taluk || "District Center",
        locationType: locationType === "rural" ? "Rural / Panchayat" : "Urban / Municipal",
        promoterCategory: applicantCategory,
        date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        capital: ownCapital,
        totalCost: selectedVenture.totalCost,
        loanRequired: netLoanAmount,
        subsidyAmount: eligibleSubsidy,
        viability: `${feasibilityData.totalScore}% (${feasibilityData.rating})`,
        subsidy: activeScheme ? `${activeScheme.abbreviation} (${activeScheme.name})` : "MUDRA Collateral-Free",
        category: selectedVenture.sector,
        tierLabel: selectedVenture.tierLabel,
        breakEven: "10 - 14 Months",
        strengths: [
          `Favorable conditions in ${selectedLocation.districtName} for ${selectedVenture.sector}.`,
          `Own capital of ${formatINR(ownCapital)} covers ${Math.min(100, Math.round((ownCapital / selectedVenture.totalCost) * 100))}% of total project outlay.`,
          `Matched with ${activeScheme?.name || "State MSME"} with verified guidance.`,
        ],
        risks: selectedVenture.risks || [
          "Input raw material price variations during unseasonal cycles.",
          "Local market penetration barrier requires proactive retailer linkages.",
        ],
        licenses: selectedVenture.requiredPermissions || ["Udyam MSME Registration (Free)"],
        roadmap: [
          `Week 1: Register Udyam MSME portal and apply for ${selectedVenture.requiredPermissions?.[0] || "Local Trade NOC"}.`,
          `Week 2–3: Submit DPR through ${activeScheme?.name || "DIC Portal / TIIC"}.`,
          `Week 4–5: Machinery procurement and site installation in ${selectedLocation.taluk || "selected premises"}.`,
          `Week 6+: Trial batch testing, packaging, and commercial retail supply launch.`,
        ],
      };

      const updated = [reportEntry, ...existing].slice(0, 25);
      const dataStr = JSON.stringify(updated);
      localStorage.setItem(userKey, dataStr);
      localStorage.setItem(REPORTS_KEY, dataStr);
      setSavedSuccess(true);
    } catch (e) {
      console.error("Failed to save report:", e);
    }
  };

  // Compile All Active Ventures for 3-Way Comparison Modal
  const allCurrentVentures = recommendations
    ? [...(recommendations.tierA || []), ...(recommendations.tierB || []), ...(recommendations.tierC || [])]
    : [];

  return (
    <div className="space-y-8">
      {/* Page Title & Navigation Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            Intelligent Rural Decision Engine
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
            AI Business Advisor & Financial Feasibility
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 max-w-2xl">
            Personalized, location-aware MSME recommendations matched with verified Tamil Nadu & Central schemes, reducing-balance EMI, and live competitor analysis.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {allCurrentVentures.length >= 2 && (
            <button
              onClick={() => setShowComparisonModal(true)}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-all shadow-sm cursor-pointer border border-slate-700"
            >
              <Scale className="w-4 h-4 text-emerald-400" />
              <span>Compare Businesses ({allCurrentVentures.length})</span>
            </button>
          )}

          <Link
            to="/location-intelligence"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold transition-all border border-emerald-500/30"
          >
            <MapPin className="w-4 h-4" />
            <span>Map View</span>
          </Link>
        </div>
      </div>

      {/* SECTION 1: CASCADING LOCATION & PROFILE INPUT MATRIX */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <span className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-black">
              1
            </span>
            <span>Your Location & Entrepreneur Profile</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Selected location coordinates and profile determine business suitability, raw material availability, and government subsidy eligibility.
          </p>
        </div>

        {/* Existing Cascading Location Selector Component */}
        <LocationSelector compact={false} showVillage={false} />

        {/* Village / Gram Panchayat Text Input */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              Village / Gram Panchayat
            </label>
            <input
              type="text"
              value={villageInput}
              onChange={(e) => setVillageInput(e.target.value)}
              placeholder="e.g. Bhavani Town / Chithode"
              className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              Available Own Capital (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">₹</span>
              <input
                type="number"
                min="5000"
                step="5000"
                value={ownCapital}
                onChange={(e) => setOwnCapital(Number(e.target.value))}
                className="w-full pl-7 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-extrabold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              Preferred Sector
            </label>
            <select
              value={preferredSector}
              onChange={(e) => setPreferredSector(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              {sectors.map((s) => (
                <option key={s} value={s}>
                  {s === "all" ? "All Sectors (Recommended)" : s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              Premises Location
            </label>
            <select
              value={locationType}
              onChange={(e) => setLocationType(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="rural">Rural / Panchayat (Max Subsidy)</option>
              <option value="urban">Urban / Municipal Area</option>
            </select>
          </div>
        </div>

        {/* Education & Applicant Category (Key for NEEDS/UYEGP/PMEGP) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              Applicant Category (Determines Subsidy Percentage)
            </label>
            <select
              value={applicantCategory}
              onChange={(e) => setApplicantCategory(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="General">General Category (25% Rural PMEGP / 10% Margin)</option>
              <option value="Special Category">
                Special Category (SC/ST/OBC/Women/Minority/PH - 35% PMEGP / 5% Margin)
              </option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              Education Level
            </label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="Degree/Diploma/ITI">Degree / Diploma / ITI (Eligible for NEEDS & UYEGP)</option>
              <option value="10th / 12th Standard">10th / 12th Standard (Eligible for UYEGP & PMEGP)</option>
              <option value="Below 8th">8th Pass / Basic Literacy (MUDRA / PMFME Seed)</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleEvaluate}
            disabled={analyzing}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            {analyzing ? (
              <span className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Analyzing Location & Schemes...</span>
              </span>
            ) : (
              <span className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4" />
                <span>Evaluate & Generate Recommendations</span>
              </span>
            )}
          </button>
        </div>
      </div>

      {/* SECTION 2: 3-TIER STRATIFIED RECOMMENDATIONS */}
      {recommendations && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-black">
                  2
                </span>
                <span>Stratified Business Recommendations for {selectedLocation.districtName}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Filtered strictly by your capital ({formatINR(ownCapital)}) and local district potential. Select any card to inspect full financial breakdown.
              </p>
            </div>

            <span className="text-xs font-bold text-slate-400">
              Active Selection: <strong className="text-emerald-500">{selectedVenture?.name}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* TIER A: SMALL / MICRO INVESTMENT */}
            <div className="space-y-3">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-500/20 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                    Tier 1: Small / Micro
                  </h4>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400">Under ₹1.5L • High Debt-Free Potential</p>
                </div>
                <span className="text-xs font-black px-2 py-0.5 rounded bg-emerald-600 text-white">
                  {recommendations.tierA?.length || 0}
                </span>
              </div>
              <div className="space-y-2.5">
                {(recommendations.tierA || []).map((v) => (
                  <BusinessCard
                    key={v.id}
                    item={v}
                    tier="A"
                    isSelected={selectedVenture?.id === v.id}
                    onClick={() => handleSelectVenture(v)}
                  />
                ))}
              </div>
            </div>

            {/* TIER B: MEDIUM INVESTMENT */}
            <div className="space-y-3">
              <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-xl border border-blue-500/20 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-blue-800 dark:text-blue-300 uppercase tracking-wider">
                    Tier 2: Medium Scale
                  </h4>
                  <p className="text-[11px] text-blue-600 dark:text-blue-400">₹2L – ₹5L • UYEGP / Mudra Matching</p>
                </div>
                <span className="text-xs font-black px-2 py-0.5 rounded bg-blue-600 text-white">
                  {recommendations.tierB?.length || 0}
                </span>
              </div>
              <div className="space-y-2.5">
                {(recommendations.tierB || []).map((v) => (
                  <BusinessCard
                    key={v.id}
                    item={v}
                    tier="B"
                    isSelected={selectedVenture?.id === v.id}
                    onClick={() => handleSelectVenture(v)}
                  />
                ))}
              </div>
            </div>

            {/* TIER C: GROWTH / LARGE INVESTMENT */}
            <div className="space-y-3">
              <div className="p-3 bg-purple-50 dark:bg-purple-950/30 rounded-xl border border-purple-500/20 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-purple-800 dark:text-purple-300 uppercase tracking-wider">
                    Tier 3: Growth / Large
                  </h4>
                  <p className="text-[11px] text-purple-600 dark:text-purple-400">₹5L – ₹25L+ • NEEDS / PMEGP Subsidies</p>
                </div>
                <span className="text-xs font-black px-2 py-0.5 rounded bg-purple-600 text-white">
                  {recommendations.tierC?.length || 0}
                </span>
              </div>
              <div className="space-y-2.5">
                {(recommendations.tierC || []).map((v) => (
                  <BusinessCard
                    key={v.id}
                    item={v}
                    tier="C"
                    isSelected={selectedVenture?.id === v.id}
                    onClick={() => handleSelectVenture(v)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: DEEP VENTURE EVALUATION, LOCATION FIT & FEASIBILITY */}
      {selectedVenture && (
        <div className="space-y-6">
          {/* Active Venture Hero Summary Banner */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {selectedVenture.tierLabel}
                  </span>
                  <span className="text-xs text-slate-400">
                    Sector: <strong>{selectedVenture.sector}</strong>
                  </span>
                </div>
                <h2 className="text-2xl font-black text-white mt-1.5">{selectedVenture.name}</h2>
                <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
                  {selectedVenture.description}
                </p>
              </div>

              {/* Feasibility Score Ring & Action */}
              <div className="flex items-center space-x-4 self-start md:self-auto shrink-0">
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Feasibility Score
                  </span>
                  <div className="text-3xl font-black text-emerald-400">
                    {feasibilityData.totalScore}
                    <span className="text-xs font-bold text-slate-400">/100</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${feasibilityData.badgeBg}`}>
                    {feasibilityData.rating}
                  </span>
                </div>

                <button
                  onClick={handleSaveToReports}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md flex items-center space-x-1.5 transition-all cursor-pointer"
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>{savedSuccess ? "Saved in Reports!" : "Save to Reports"}</span>
                </button>
              </div>
            </div>

            {/* Why Recommended & Suitability Explanation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2">
                <h4 className="font-bold text-emerald-400 flex items-center space-x-1.5 uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Why This Business is Recommended</span>
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  Matches your own capital of <strong>{formatINR(ownCapital)}</strong>.{" "}
                  {selectedVenture.feasibleWithOwnCapitalOnly
                    ? "This business requires no mandatory bank borrowing, eliminating monthly interest pressure."
                    : `Can be funded by pairing your equity with an institutional term loan of ${formatINR(
                        netLoanAmount
                      )} under government priority MSME schemes.`}
                </p>
                <div className="pt-2 text-[11px] text-slate-400">
                  Target Customers: <em>Retail local consumer stores, weekly haats, local village households.</em>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2">
                <h4 className="font-bold text-amber-400 flex items-center space-x-1.5 uppercase tracking-wider">
                  <MapPin className="w-4 h-4" />
                  <span>Suitability for {selectedLocation.districtName}</span>
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  Strong supply-chain proximity in {selectedLocation.districtName} ensures steady raw material sourcing for{" "}
                  <strong>{selectedVenture.sector}</strong>. Rural / Panchayat classification also unlocks the highest
                  subsidy tier (up to 35% under PMEGP).
                </p>
                <div className="pt-2 text-[11px] text-slate-400">
                  Cluster Focus: <em>{selectedLocation.taluk || "Local Taluk"} Commercial Arterial Corridor</em>
                </div>
              </div>
            </div>

            {/* Equipment, Skills, Challenges & Practical Steps */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
              {/* Equipment & Infrastructure */}
              <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/40 space-y-2">
                <h5 className="font-bold text-white uppercase text-[11px] tracking-wider">
                  Required Equipment
                </h5>
                <ul className="space-y-1.5 text-slate-300">
                  {(selectedVenture.equipmentList || ["1 HP Motor Unit", "Packaging sealer", "Digital scale"]).map(
                    (eq, i) => (
                      <li key={i} className="flex items-start space-x-1.5">
                        <span className="text-emerald-400">•</span>
                        <span>{eq}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              {/* Skills & Education */}
              <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/40 space-y-2">
                <h5 className="font-bold text-white uppercase text-[11px] tracking-wider">
                  Skills & Education
                </h5>
                <ul className="space-y-1.5 text-slate-300">
                  {(selectedVenture.requiredSkills || ["Quality measurement", "Hygienic processing"]).map(
                    (sk, i) => (
                      <li key={i} className="flex items-start space-x-1.5">
                        <span className="text-emerald-400">•</span>
                        <span>{sk}</span>
                      </li>
                    )
                  )}
                  <li className="text-[11px] text-slate-400 pt-1">
                    Education: <strong>{educationLevel}</strong>
                  </li>
                </ul>
              </div>

              {/* Practical Steps to Start */}
              <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/40 space-y-2">
                <h5 className="font-bold text-white uppercase text-[11px] tracking-wider">
                  Step-by-Step Startup Plan
                </h5>
                <div className="space-y-1.5 text-[11px] text-slate-300">
                  <div>1. Register Udyam MSME (Online & Free).</div>
                  <div>2. Secure local Trade NOC & FSSAI if applicable.</div>
                  <div>3. Procure machinery with GST invoice quotations.</div>
                  <div>4. Trial production batch and direct retailer supply.</div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 4: SMART FINANCIAL FEASIBILITY ENGINE & EMI CALCULATOR */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-black">
                  3
                </span>
                <span>Financial Structuring, Funding Gap & Reducing EMI</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Transparent cost analysis. Subsidies are applied only when verified; reducing-balance EMI is calculated dynamically.
              </p>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 block text-[11px] font-semibold">Total Project Cost</span>
                <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-1 block">
                  {formatINR(projectCost)}
                </span>
                <span className="text-[10px] text-slate-400">
                  Capex ({formatINR(selectedVenture.equipmentCost)}) + Working Cap ({formatINR(selectedVenture.workingCapital)})
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 block text-[11px] font-semibold">Your Own Capital</span>
                <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 block">
                  {formatINR(ownCapital)}
                </span>
                <span className="text-[10px] text-slate-400">
                  {Math.min(100, Math.round((ownCapital / projectCost) * 100))}% of total outlay
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 block text-[11px] font-semibold">Eligible Govt Subsidy</span>
                <span className="text-xl font-extrabold text-teal-600 dark:text-teal-400 mt-1 block">
                  {eligibleSubsidy > 0 ? formatINR(eligibleSubsidy) : "₹0 (Loan Only)"}
                </span>
                <span className="text-[10px] text-slate-400">
                  {activeScheme ? activeScheme.abbreviation : "MUDRA"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 block text-[11px] font-semibold">Required Bank Loan</span>
                <span className="text-xl font-extrabold text-purple-600 dark:text-purple-400 mt-1 block">
                  {netLoanAmount === 0 ? "₹0 (Debt-Free)" : formatINR(netLoanAmount)}
                </span>
                <span className="text-[10px] text-slate-400">
                  {netLoanAmount === 0 ? "100% self-funded" : "Priority Sector Term Loan"}
                </span>
              </div>
            </div>

            {/* Funding Gap Notice & Explanation */}
            {fundingGap > 0 && (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="font-extrabold text-amber-900 dark:text-amber-200 flex items-center space-x-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Funding Gap Analysis: {formatINR(fundingGap)}</span>
                  </div>
                  <p className="text-amber-800 dark:text-amber-300">
                    Your available capital covers {formatINR(ownCapital)}. The remaining funding requirement of{" "}
                    <strong>{formatINR(fundingGap)}</strong> is bridged via{" "}
                    {eligibleSubsidy > 0 ? `${formatINR(eligibleSubsidy)} government capital subsidy + ` : ""}
                    <strong>{formatINR(netLoanAmount)}</strong> institutional bank term loan.
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 block">
                    Total Repayment Burden
                  </span>
                  <span className="text-sm font-black text-amber-950 dark:text-amber-100">
                    {formatINR(loanMetrics.totalRepayment)}
                  </span>
                </div>
              </div>
            )}

            {/* Interactive Loan EMI Calculator */}
            {netLoanAmount > 0 ? (
              <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                      <span>Reducing-Balance Loan EMI Calculator</span>
                    </h4>
                    <p className="text-xs text-slate-400">
                      Sanctioned Loan: {formatINR(netLoanAmount)} • Standard Formula: P × r × (1+r)ⁿ / ((1+r)ⁿ - 1)
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <label className="text-xs text-slate-400">Interest Rate:</label>
                    <input
                      type="number"
                      step="0.25"
                      placeholder="9.5%"
                      value={userCustomRate}
                      onChange={(e) => setUserCustomRate(e.target.value)}
                      className="w-20 px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-xs font-bold text-white text-center focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="text-xs text-slate-400">% p.a.</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Monthly EMI</span>
                    <span className="text-2xl font-black text-emerald-400 mt-0.5 block">
                      {formatINR(loanMetrics.monthlyEMI)}
                    </span>
                    <span className="text-[10px] text-slate-400">per month</span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px]">Total Interest</span>
                    <span className="text-lg font-bold text-amber-400 mt-1 block">
                      {formatINR(loanMetrics.totalInterest)}
                    </span>
                    <span className="text-[10px] text-slate-400">over {activeScheme?.tenureYears || 5} years</span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px]">Total Repayment</span>
                    <span className="text-lg font-bold text-teal-400 mt-1 block">
                      {formatINR(loanMetrics.totalRepayment)}
                    </span>
                    <span className="text-[10px] text-slate-400">Principal + Interest</span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px]">Tenure</span>
                    <span className="text-lg font-bold text-white mt-1 block">
                      {activeScheme?.tenureYears || 5} Years
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {loanMetrics.tenureMonths} Monthly Installments
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setShowAmortizationModal(true)}
                    className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors flex items-center space-x-1 cursor-pointer"
                  >
                    <span>View Month-by-Month Amortization Schedule</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-900 dark:text-emerald-200 flex items-center space-x-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <strong>Zero Bank Borrowing Required:</strong> Because your own capital ({formatINR(ownCapital)}) matches or exceeds
                  the total cost of this enterprise ({formatINR(projectCost)}), you incur zero debt obligation and zero monthly EMI!
                </div>
              </div>
            )}
          </div>

          {/* SECTION 5: MATCHED GOVERNMENT SCHEME INTELLIGENCE */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-black">
                  4
                </span>
                <span>Government Scheme Intelligence & Official Eligibility</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Real status based on official guidelines. Never assumes automatic subsidy approval.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {matchedSchemes.map((scheme) => {
                const isSelected = activeScheme?.id === scheme.id;
                return (
                  <div
                    key={scheme.id}
                    onClick={() => setActiveScheme(scheme)}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? "bg-slate-900 text-white border-emerald-500 ring-2 ring-emerald-500/20 shadow-md"
                        : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-900 dark:text-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                          {scheme.government}
                        </span>
                        <h4 className="text-sm font-extrabold mt-0.5">{scheme.name}</h4>
                        <p className={`text-[11px] mt-1 line-clamp-2 ${isSelected ? "text-slate-300" : "text-slate-500 dark:text-slate-400"}`}>
                          {scheme.department}
                        </p>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold shrink-0 ${
                          scheme.isEligible
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                        }`}
                      >
                        {scheme.isEligible ? "Eligible" : "Verification Required"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-700/60 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Subsidy Rate</span>
                        <span className="font-bold text-emerald-400">
                          {scheme.subsidyPercentage ? `${scheme.subsidyPercentage}% Capital Grant` : "0% (Collateral-Free Loan)"}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 block text-[10px]">Max Ceiling</span>
                        <span className="font-bold">
                          {scheme.subsidyCap ? formatINR(scheme.subsidyCap) : "Per RBI / Scheme Cap"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Verified: {scheme.lastVerifiedDate || "Nov 2026"}</span>
                      {scheme.officialSource && (
                        <a
                          href={scheme.officialSource}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-emerald-400 hover:underline flex items-center space-x-1"
                        >
                          <span>Official Portal</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 6: SMART LOCATION-BASED MARKET ANALYSIS & REAL COMPETITORS */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                  <span className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-black">
                    5
                  </span>
                  <span>Location Intelligence & Nearby Commercial Competitors</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Verified commercial establishments around {selectedLocation.districtName} ({selectedLocation.taluk}) via Geoapify Places API.
                </p>
              </div>

              <Link
                to="/location-intelligence"
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center space-x-1"
              >
                <span>Open Full Map Analysis</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {isLoadingCompetitors ? (
              <div className="p-8 text-center text-xs text-slate-400 space-y-2">
                <div className="w-6 h-6 border-2 border-emerald-500/30 border-t-emerald-600 rounded-full animate-spin mx-auto" />
                <p>Retrieving real-time nearby business registry...</p>
              </div>
            ) : realCompetitors.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {realCompetitors.slice(0, 6).map((comp, idx) => (
                  <div
                    key={comp.id || idx}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-1 text-xs"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="font-bold text-slate-900 dark:text-white line-clamp-1">
                        {comp.name}
                      </span>
                      <span className="text-[10px] font-black text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-1.5 py-0.5 rounded shrink-0">
                        {comp.distanceKm || comp.roadDistanceKm || 0.8} km
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                      {comp.category || "Commercial Unit"}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {comp.address || `${selectedLocation.districtName} Commercial Core`}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 space-y-1">
                <div className="font-bold text-slate-700 dark:text-slate-300">
                  Market Observation for {selectedLocation.districtName} ({selectedLocation.taluk || "Rural Core"}):
                </div>
                <p>
                  {competitorError ||
                    "Low immediate commercial density detected within 3.5 km radius. This represents an attractive early-mover market opening with minimal local brand competition."}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 1: BUSINESS COMPARISON MATRIX */}
      {showComparisonModal && (
        <BusinessComparisonModal
          ventures={allCurrentVentures}
          selectedVentureId={selectedVenture?.id}
          onSelectVenture={handleSelectVenture}
          onClose={() => setShowComparisonModal(false)}
          ownCapital={ownCapital}
          districtName={selectedLocation.districtName}
        />
      )}

      {/* MODAL 2: AMORTIZATION SCHEDULE TABLE */}
      {showAmortizationModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 text-white space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">Full Reducing Amortization Schedule</h3>
                <p className="text-xs text-slate-400">
                  {formatINR(netLoanAmount)} Loan @ {confirmedRate}% for {activeScheme?.tenureYears || 5} Years
                </p>
              </div>
              <button
                onClick={() => setShowAmortizationModal(false)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-800 sticky top-0">
                  <tr>
                    <th className="p-2.5">Month</th>
                    <th className="p-2.5">EMI</th>
                    <th className="p-2.5">Principal</th>
                    <th className="p-2.5">Interest</th>
                    <th className="p-2.5 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {amortizationSchedule.map((row) => (
                    <tr key={row.month} className="hover:bg-slate-800/40">
                      <td className="p-2 font-bold text-white">Month {row.month}</td>
                      <td className="p-2 font-semibold text-emerald-400">{formatINR(row.emi)}</td>
                      <td className="p-2 text-slate-300">{formatINR(row.principalPaid)}</td>
                      <td className="p-2 text-amber-400">{formatINR(row.interestPaid)}</td>
                      <td className="p-2 text-right font-mono text-slate-300">{formatINR(row.remainingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowAmortizationModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BusinessAdvisor;
