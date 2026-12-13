import React, { useState } from "react";
import {
  TrendingUp,
  CheckCircle2,
  Factory,
  Wheat,
  MapPin,
  ArrowUpRight,
  BarChart3,
  Truck,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { useLocation } from "../../context/LocationContext";
import LocationSelector from "../../components/common/LocationSelector";
import {
  TAMIL_NADU_DISTRICTS,
  DISTRICT_SPECIALIZATIONS,
  TN_TALUKS_BY_DISTRICT,
} from "../../data/tamilNaduLocations";

const DISTRICT_DETAILED_DATA = {
  erode: {
    economicZone: "Western Agro-Industrial Corridor",
    primaryHub: "Erode Market Junction & Perundurai SIPCOT",
    keyRawMaterials: ["Turmeric (G.I. Tag)", "Grey Cotton Fabric", "Raw Cow Milk", "Sugarcane"],
    apmcMandiActivity: "Erode Turmeric Mandi (2nd largest in India) & Bhavani Textile Mart",
    topEmergingOpportunities: [
      { name: "Curcumin Extraction & Value Addition", demand: "High", investment: "₹8L–₹25L", subsidyEligible: "NEEDS / PMFME (35%)" },
      { name: "Eco-Dyeing & OE Yarn Knitting Ancillary", demand: "Very High", investment: "₹5L–₹18L", subsidyEligible: "UYEGP / NEEDS" },
      { name: "Bhavani Heritage Jamakkalam Online Export", demand: "Moderate", investment: "₹2L–₹6L", subsidyEligible: "PM Vishwakarma / PMEGP" },
      { name: "Paneer & Value-Added Dairy Chilling Center", demand: "High", investment: "₹6L–₹15L", subsidyEligible: "Dairy Entrepreneurship Scheme" },
    ],
    marketDrivers: [
      "Perundurai SIPCOT industrial ecosystem provides steady B2B supply demand.",
      "Direct daily logistics connectivity via NH544 to Coimbatore, Salem, and Cochin Port.",
      "High concentration of skilled loom technicians and agricultural labor.",
    ],
    logisticsRating: "Excellent (Direct Rail & NH-544)",
    consumptionIndex: "84 / 100",
  },
  coimbatore: {
    economicZone: "Western Industrial & Engineering Hub",
    primaryHub: "Gandhipuram, SIDCO Kurichi, Coimbatore South",
    keyRawMaterials: ["Engineering Steels", "Pumps & Motors Parts", "Poultry Feed", "Cotton Yarn"],
    apmcMandiActivity: "Sulur & Pollachi Coconut Mandi, Coimbatore Agro Mart",
    topEmergingOpportunities: [
      { name: "CNC Machining & Component Turning", demand: "Very High", investment: "₹10L–₹30L", subsidyEligible: "NEEDS / CGTMSE" },
      { name: "Virgin Coconut Oil & Desiccated Powder (Pollachi)", demand: "High", investment: "₹6L–₹20L", subsidyEligible: "PMFME / PMEGP" },
      { name: "Wet Grinder Component Precision Assembly", demand: "Moderate", investment: "₹4L–₹12L", subsidyEligible: "UYEGP" },
      { name: "EV Two-Wheeler Battery Servicing & Spares", demand: "Rapid Growing", investment: "₹3L–₹10L", subsidyEligible: "UYEGP / PMEGP" },
    ],
    marketDrivers: [
      "Pioneer MSME district in South India with dense supply chains.",
      "Direct international air cargo and access to western export corridors.",
      "Over 100,000 operational micro and small manufacturing units.",
    ],
    logisticsRating: "World-Class (International Airport & Rail)",
    consumptionIndex: "92 / 100",
  },
  tiruppur: {
    economicZone: "Western Export Knitwear Belt",
    primaryHub: "Tiruppur Khaderpet, SIDCO Mudalipalayam",
    keyRawMaterials: ["Cotton Yarn", "Elastane", "Recycled PET Fabric", "Packaging Cartons"],
    apmcMandiActivity: "Kangeyam Butter & Sesame Mandi, Dharapuram Coconut Mart",
    topEmergingOpportunities: [
      { name: "Garment Accessories, Elastic & Tags Manufacturing", demand: "Very High", investment: "₹5L–₹16L", subsidyEligible: "NEEDS / UYEGP" },
      { name: "Cold-Pressed Sesame (Kangeyam) Oil Unit", demand: "High", investment: "₹4L–₹12L", subsidyEligible: "PMFME (35%)" },
      { name: "Knitted Waste Fabric Recycling & Upcycling", demand: "Growing", investment: "₹6L–₹18L", subsidyEligible: "PMEGP / NEEDS" },
      { name: "Specialized Garment Screen Printing & Foil Work", demand: "High", investment: "₹3L–₹8L", subsidyEligible: "UYEGP" },
    ],
    marketDrivers: [
      "Accounts for over 50% of India's total cotton knitwear apparel exports.",
      "Continuous domestic and international order pipelines.",
      "Heavy demand for auxiliary services like tags, labels, and boxes.",
    ],
    logisticsRating: "Excellent (Fast corridor to Tuticorin & Cochin)",
    consumptionIndex: "88 / 100",
  },
  thanjavur: {
    economicZone: "Cauvery Delta Agro Belt",
    primaryHub: "Thanjavur Old Bus Stand & Kumbakonam Mahamaham Cluster",
    keyRawMaterials: ["Paddy / Rice", "Coconut", "Banana Pseudo-Stem", "Bronze & Bell Metal"],
    apmcMandiActivity: "Pattukkottai Coconut Market & Delta Regulated Paddy Mandis",
    topEmergingOpportunities: [
      { name: "Modern Parboiled Rice Milling & Husk Briquetting", demand: "High", investment: "₹8L–₹25L", subsidyEligible: "PMFME / NEEDS" },
      { name: "Coconut Leaf & Coir Geo-Textile Weaving", demand: "Growing", investment: "₹3L–₹9L", subsidyEligible: "Coir Board / PMEGP" },
      { name: "Traditional Bronze Crafts & Art Plate Finishing", demand: "Steady", investment: "₹2L–₹6L", subsidyEligible: "PM Vishwakarma" },
      { name: "Banana Fiber Extraction & Organic Packaging", demand: "High", investment: "₹4L–₹11L", subsidyEligible: "PMFME / UYEGP" },
    ],
    marketDrivers: [
      "The Granary of Tamil Nadu with high agricultural biomass availability.",
      "Immense cultural and spiritual tourism footfall in Kumbakonam and Thanjavur.",
      "Increasing push for agro-processing clusters by state DIC.",
    ],
    logisticsRating: "Good (Mainline Delta Railway & State Highways)",
    consumptionIndex: "76 / 100",
  },
  madurai: {
    economicZone: "Southern Commercial & Cultural Junction",
    primaryHub: "Mattuthavani Flower Market & Thirumangalam Cluster",
    keyRawMaterials: ["Madurai Malli (Jasmine)", "Pulses", "Raw Hides", "Granite Blocks"],
    apmcMandiActivity: "Mattuthavani Central Flower & Vegetable Market",
    topEmergingOpportunities: [
      { name: "Jasmine Absolute & Essential Oil Extraction", demand: "Very High", investment: "₹7L–₹20L", subsidyEligible: "PMFME / NEEDS" },
      { name: "Traditional Sungudi Saree Dyeing & Modern Retailing", demand: "Moderate", investment: "₹2L–₹7L", subsidyEligible: "PM Vishwakarma" },
      { name: "Idli / Dosa Wet Batter Commercial Packing Unit", demand: "High", investment: "₹3L–₹8L", subsidyEligible: "UYEGP / PMEGP" },
      { name: "Chikmagalur / Kodaikanal Spices Packaging Hub", demand: "Growing", investment: "₹4L–₹10L", subsidyEligible: "PMFME" },
    ],
    marketDrivers: [
      "Central gateway connecting all southern districts of Tamil Nadu.",
      "High domestic consumer spend and heavy year-round religious tourism.",
      "World-famous GI-tagged Madurai Jasmine brings premium export pricing.",
    ],
    logisticsRating: "Excellent (Madurai Airport, Ring Roads, 4-Lane NH)",
    consumptionIndex: "86 / 100",
  },
  salem: {
    economicZone: "Central Mineral & Agro-Processing Hub",
    primaryHub: "Shevapet Commercial Mandi & Omalur Cluster",
    keyRawMaterials: ["Tapioca Roots (Sago)", "Iron Ore / Steel", "Malgova Mangoes", "Raw Silk Cocoon"],
    apmcMandiActivity: "SAGOSERVE (Salem Starch & Sago Market) & Shevapet Mandi",
    topEmergingOpportunities: [
      { name: "Tapioca Wafer, Sago & Starch Value Addition", demand: "High", investment: "₹5L–₹18L", subsidyEligible: "PMFME / NEEDS" },
      { name: "Silk Reeling & Twisting Micro-Unit", demand: "Steady", investment: "₹3L–₹10L", subsidyEligible: "Sericulture Subsidy / PMEGP" },
      { name: "Steel Fabrication & Storage Rack Manufacturing", demand: "High", investment: "₹6L–₹15L", subsidyEligible: "NEEDS / UYEGP" },
      { name: "Mango Pulp & Fruit Bar Processing Unit", demand: "Seasonal High", investment: "₹5L–₹14L", subsidyEligible: "PMFME" },
    ],
    marketDrivers: [
      "SAGOSERVE handles over 80% of India's sago trade.",
      "Strategic highway crossroads linking Chennai, Bengaluru, and Southern TN.",
      "Rich mineral and agricultural hinterland in Kolli Hills and Shevaroys.",
    ],
    logisticsRating: "Very High (Junction Railway, NH44, NH544)",
    consumptionIndex: "81 / 100",
  },
};

const getDistrictProfile = (districtId, districtName, zone) => {
  if (DISTRICT_DETAILED_DATA[districtId]) return DISTRICT_DETAILED_DATA[districtId];
  const specializations = DISTRICT_SPECIALIZATIONS[districtId] || ["Agro-Processing", "Local Retail", "MSME Manufacturing"];
  return {
    economicZone: `${zone} Tamil Nadu Regional MSME Belt`,
    primaryHub: `${districtName} Central Market & District Industries Centre (DIC)`,
    keyRawMaterials: specializations.slice(0, 4),
    apmcMandiActivity: `${districtName} Regulated Agricultural Produce Market Committee (APMC)`,
    topEmergingOpportunities: specializations.map((spec, i) => ({
      name: `${spec} Micro-Enterprise & Processing Unit`,
      demand: i === 0 ? "High" : "Moderate",
      investment: i === 0 ? "₹5L–₹15L" : "₹2L–₹8L",
      subsidyEligible: i % 2 === 0 ? "NEEDS / PMFME (35%)" : "UYEGP / PMEGP (25%)",
    })),
    marketDrivers: [
      `Active District Industries Centre (DIC) single-window credit support for ${districtName}.`,
      `Local raw material abundance in ${specializations[0]} and direct rural worker availability.`,
      "State Government priority district for MSME cluster infrastructure.",
    ],
    logisticsRating: "Good (State Highways & Rail Connectivity)",
    consumptionIndex: "75 / 100",
  };
};

const demandColors = {
  "Very High": "#059669",
  "High": "#0ea5e9",
  "Moderate": "#f59e0b",
  "Growing": "#6366f1",
  "Steady": "#64748b",
  "Seasonal High": "#ec4899",
  "Rapid Growing": "#10b981",
};

export const MarketAnalysis = () => {
  const { selectedLocation, setDistrict } = useLocation();
  const [selectedZoneFilter, setSelectedZoneFilter] = useState("All");

  const currentDistrictId = selectedLocation.districtId || "erode";
  const currentDistrictName = selectedLocation.districtName || "Erode";
  const currentDistrictObj = TAMIL_NADU_DISTRICTS.find((d) => d.id === currentDistrictId) || TAMIL_NADU_DISTRICTS[7];

  const profile = getDistrictProfile(currentDistrictId, currentDistrictName, currentDistrictObj.zone || "Western");
  const taluksList = TN_TALUKS_BY_DISTRICT[currentDistrictId] || [];

  const filteredDistricts =
    selectedZoneFilter === "All"
      ? TAMIL_NADU_DISTRICTS
      : TAMIL_NADU_DISTRICTS.filter((d) => d.zone === selectedZoneFilter);

  // Chart data for opportunities
  const opportunityChartData = profile.topEmergingOpportunities.map((opp) => ({
    name: opp.name.length > 25 ? opp.name.substring(0, 25) + "…" : opp.name,
    demand: opp.demand,
    color: demandColors[opp.demand] || "#64748b",
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Market Analysis</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Real industrial clusters, raw materials, and opportunities across all 38 Tamil Nadu districts.
          </p>
        </div>
        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
          <CheckCircle2 className="w-4 h-4 mr-1.5" /> All 38 Districts Covered
        </span>
      </div>

      <LocationSelector />

      {/* District Hero Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <span className="text-xs font-medium text-emerald-400 uppercase tracking-wide">
              {currentDistrictObj.zone} Tamil Nadu · District Profile
            </span>
            <h2 className="text-3xl font-bold text-white mt-1">{currentDistrictName}</h2>
            <p className="text-slate-400 mt-1">{profile.economicZone}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-sm text-slate-200">
              <span className="text-slate-400">HQ: </span><strong>{currentDistrictObj.headquarters}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-sm text-slate-200">
              <span className="text-slate-400">Taluks: </span><strong className="text-emerald-300">{taluksList.length}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-emerald-900/60 border border-emerald-700/60 text-sm text-slate-200">
              <span className="text-emerald-300">Index: </span><strong>{profile.consumptionIndex}</strong>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5 border-t border-slate-800 text-sm">
          <div>
            <span className="text-slate-400 block text-xs uppercase tracking-wide mb-1">Primary Market Hub</span>
            <p className="text-white font-medium">{profile.primaryHub}</p>
          </div>
          <div>
            <span className="text-slate-400 block text-xs uppercase tracking-wide mb-1">Key Market / Mandi</span>
            <p className="text-white font-medium">{profile.apmcMandiActivity}</p>
          </div>
          <div>
            <span className="text-slate-400 block text-xs uppercase tracking-wide mb-1">Logistics Rating</span>
            <p className="text-emerald-300 font-medium">{profile.logisticsRating}</p>
          </div>
        </div>
      </div>

      {/* Opportunities Grid */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Top Business Opportunities — {currentDistrictName}
            </h3>
          </div>
          <span className="text-sm text-slate-400">Based on district resources & DIC focus</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {profile.topEmergingOpportunities.map((opp, idx) => (
            <div
              key={idx}
              className="p-5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/60 hover:border-emerald-300 dark:hover:border-emerald-600 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold text-white mb-2"
                    style={{ background: demandColors[opp.demand] || "#64748b" }}
                  >
                    {opp.demand} Demand
                  </span>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">{opp.name}</h4>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-300 dark:text-slate-500 shrink-0 mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                <div>
                  <span className="text-xs text-slate-400 block mb-0.5">Est. Capital</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{opp.investment}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block mb-0.5">Scheme</span>
                  <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{opp.subsidyEligible}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3-Column Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Raw Materials */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center space-x-2 mb-4">
            <Wheat className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Key Raw Materials</h3>
          </div>
          <div className="space-y-2">
            {profile.keyRawMaterials.map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                <span className="text-sm font-medium text-slate-800 dark:text-white">{item}</span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Available</span>
              </div>
            ))}
          </div>
        </div>

        {/* Growth Drivers */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center space-x-2 mb-4">
            <Factory className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Why Businesses Succeed Here</h3>
          </div>
          <ul className="space-y-3">
            {profile.marketDrivers.map((driver, i) => (
              <li key={i} className="flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{driver}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Taluks */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center space-x-2 mb-4">
            <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Taluks in {currentDistrictName}</h3>
          </div>
          <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
            {taluksList.map((taluk, i) => (
              <span key={i} className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium border border-slate-200 dark:border-slate-700">
                {taluk}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Statewide District Explorer */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">District Directory — All 38 Districts</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Select any district to explore its business ecosystem.</p>
          </div>
          <div className="flex items-center space-x-1.5 text-sm flex-wrap gap-1.5">
            {["All", "Western", "Southern", "Central", "Northern"].map((zone) => (
              <button
                key={zone}
                onClick={() => setSelectedZoneFilter(zone)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  selectedZoneFilter === zone
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {zone}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {filteredDistricts.map((d) => {
            const isSelected = d.id === currentDistrictId;
            return (
              <button
                key={d.id}
                onClick={() => setDistrict(d.id)}
                className={`p-3 rounded-xl text-left border transition-all ${
                  isSelected
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 shadow-sm ring-1 ring-emerald-500"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-600"
                }`}
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{d.name}</div>
                <div className="text-xs text-slate-400 mt-0.5 flex items-center justify-between">
                  <span>{d.zone}</span>
                  {isSelected && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MarketAnalysis;
