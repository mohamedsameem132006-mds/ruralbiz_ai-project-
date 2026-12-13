import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Calculator,
  Landmark,
  ArrowUpRight,
  MapPin,
  Clock,
  Sparkles,
  Building,
  BrainCircuit,
  TrendingUp,
  CheckCircle,
  PlusCircle,
  ChevronRight,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import useAuth from "../../hooks/useAuth";
import { useLocation } from "../../context/LocationContext";
import LocationSelector from "../../components/common/LocationSelector";
import { calculateEMI, formatINR } from "../../utils/finance";

const STORAGE_KEY = "ruralbiz_saved_reports";
const ACTIVITIES_KEY = "ruralbiz_recent_activities";

const StatCard = ({ title, value, sub, icon: Icon, color, link, accent }) => (
  <Link
    to={link}
    className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 group stat-card"
  >
    <div className="flex items-start justify-between mb-4">
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center shadow-sm"
        style={{ background: color }}
      >
        <Icon className="w-5 h-5 text-white" />
      </div>
      <ArrowUpRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-emerald-500 transition-colors" />
    </div>
    <div className="space-y-1">
      <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
      <div className="text-2xl font-bold text-slate-900 dark:text-white">{value}</div>
      <p className="text-xs text-slate-400 dark:text-slate-500">{sub}</p>
    </div>
  </Link>
);

const QuickActionCard = ({ title, desc, icon: Icon, link, btnText, color }) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-emerald-300 dark:hover:border-emerald-700 transition-all flex flex-col justify-between gap-4">
    <div>
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
        style={{ background: color || "#0f172a" }}
      >
        <Icon className="w-5 h-5 text-white" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{desc}</p>
    </div>
    <Link
      to={link}
      className="inline-flex items-center space-x-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 group"
    >
      <span>{btnText}</span>
      <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
    </Link>
  </div>
);

export const Dashboard = () => {
  const { userProfile, currentUser } = useAuth();
  const { selectedLocation, currentSpecializations } = useLocation();

  const userKey = currentUser ? `${STORAGE_KEY}_${currentUser.uid}` : STORAGE_KEY;
  const userActKey = currentUser ? `${ACTIVITIES_KEY}_${currentUser.uid}` : ACTIVITIES_KEY;

  const rawName =
    userProfile?.fullName ||
    (currentUser?.displayName && currentUser.displayName !== currentUser.email ? currentUser.displayName : "") ||
    (currentUser?.email ? currentUser.email.split("@")[0].replace(/[0-9]/g, "").replace(/[._-]/g, " ").trim() : "") ||
    "Mohamed Sameem";

  const entrepreneurName = rawName
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ") || "Mohamed Sameem";

  const [reportCount, setReportCount] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(userKey);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        setReportCount(parsed.length);
      } else {
        setReportCount(3);
      }
    } catch {
      setReportCount(0);
    }
  }, [userKey]);

  const [showActivityModal, setShowActivityModal] = useState(false);
  const [activities, setActivities] = useState(() => {
    try {
      const saved = localStorage.getItem(userActKey);
      return saved ? JSON.parse(saved) : [
        { id: 1, title: `Evaluated ${selectedLocation.districtName} Agro-Processing Feasibility`, date: "Today, 11:20 AM", badge: "AI Advisor", status: "Score: 86/100" },
        { id: 2, title: `Calculated 5-Year Amortization Schedule`, date: "Yesterday, 03:15 PM", badge: "Loan Calculator", status: "Saved" },
        { id: 3, title: "Matched Tamil Nadu NEEDS & PMEGP Subsidies", date: "Nov 04, 2026", badge: "Govt Schemes", status: "Eligible" },
      ];
    } catch {
      return [];
    }
  });

  const clearActivities = () => {
    setActivities([]);
    localStorage.setItem(userActKey, JSON.stringify([]));
  };

  // Funding breakdown chart data
  const fundingData = [
    { name: "Own Capital", value: 15, color: "#059669" },
    { name: "Subsidy", value: 25, color: "#0ea5e9" },
    { name: "Bank Loan", value: 60, color: "#0f172a" },
  ];

  // Dynamic deterministic benchmark calculation from single source of truth (finance.js)
  const exampleEmiValue = calculateEMI(350000, 9.5, 5);

  const statCards = [
    { title: "Saved Reports", value: reportCount === 0 ? "0" : reportCount.toString(), sub: reportCount === 0 ? "No reports yet" : "In your account", icon: FileText, color: "#3b82f6", link: "/reports" },
    { title: "Active District", value: selectedLocation.districtName, sub: selectedLocation.taluk || "District Center", icon: Building, color: "#059669", link: "/market-analysis" },
    { title: "Max Subsidy", value: "25% - 35%", sub: "PMEGP Rural / Special Cat", icon: Landmark, color: "#d97706", link: "/government-schemes" },
    { title: "Example EMI", value: formatINR(exampleEmiValue), sub: "₹3.5L @ 9.5% for 5 Yrs", icon: Calculator, color: "#7c3aed", link: "/loan-calculator" },
  ];

  const quickActions = [
    { title: "AI Business Advisor", desc: `Discover business opportunities matched to ${selectedLocation.districtName}.`, icon: BrainCircuit, link: "/advisor", btnText: "Open Advisor", color: "#059669" },
    { title: "Loan & EMI Calculator", desc: "Simulate repayment schedules and moratorium impacts.", icon: Calculator, link: "/loan-calculator", btnText: "Calculate EMI", color: "#0f172a" },
    { title: "Government Schemes", desc: "Browse verified Tamil Nadu state and central subsidies.", icon: Landmark, link: "/government-schemes", btnText: "Explore Schemes", color: "#d97706" },
    { title: "Market Analysis", desc: `Explore key industries and opportunities in ${selectedLocation.districtName}.`, icon: TrendingUp, link: "/market-analysis", btnText: "View Market Data", color: "#7c3aed" },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-slate-900 p-8 text-white shadow-xl">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute right-0 top-0 w-80 h-80 rounded-full bg-emerald-400 blur-3xl translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-sm font-semibold border border-emerald-500/30">
                Tamil Nadu MSME Intelligence
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome, <span className="text-emerald-400">{entrepreneurName.split(" ")[0]}</span>
            </h1>
            <div className="flex items-center space-x-2 text-slate-300">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-sm">
                Active jurisdiction:{" "}
                <strong className="text-white">{selectedLocation.districtName} District</strong>
                {selectedLocation.taluk && `, ${selectedLocation.taluk}`}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/advisor"
              className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm shadow-md transition-all hover:scale-105"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Start Analysis</span>
            </Link>
            <Link
              to="/reports"
              className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm border border-slate-700 transition-all"
            >
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>My Reports ({reportCount})</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Location Selector */}
      <LocationSelector />

      {/* District Specializations */}
      {currentSpecializations.length > 0 && (
        <div className="bg-white dark:bg-slate-900 px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              High-potential sectors in {selectedLocation.districtName}:
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {currentSpecializations.map((spec, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-sm font-medium border border-emerald-200 dark:border-emerald-800"
              >
                {spec}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat, idx) => (
          <StatCard key={idx} {...stat} />
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2 space-y-5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Advisory Modules</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickActions.map((qa, i) => (
              <QuickActionCard key={i} {...qa} />
            ))}
          </div>
        </div>

        {/* Right Column: Activity + Funding Chart */}
        <div className="space-y-5">
          {/* Funding Breakdown Chart */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
              Typical MSME Funding Mix
            </h3>
            <p className="text-xs text-slate-400 mb-4">Under PMEGP Rural scheme (illustrative)</p>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={fundingData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {fundingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value}%`, name]}
                  contentStyle={{ fontSize: "12px", borderRadius: "8px" }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {fundingData.map((d, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                    <span className="text-slate-600 dark:text-slate-300">{d.name}</span>
                  </div>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{d.value}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-slate-400" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Recent Activity</h3>
              </div>
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-lg">
                Latest
              </span>
            </div>

            <div className="space-y-3">
              {activities.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">No recent activities recorded.</p>
              ) : (
                activities.slice(0, 3).map((act, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{act.badge}</span>
                      <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-white dark:bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
                        {act.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-snug">{act.title}</p>
                    <p className="text-xs text-slate-400">{act.date}</p>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={() => setShowActivityModal(true)}
              className="w-full mt-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 transition-colors"
            >
              View All Activity ({activities.length})
            </button>
          </div>
        </div>
      </div>

      {/* Activity Modal */}
      {showActivityModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Activity History</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">All actions across advisory modules</p>
              </div>
              <button
                onClick={() => setShowActivityModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xl font-bold p-1"
              >
                ×
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
              {activities.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">History log is empty.</p>
              ) : (
                activities.map((act) => (
                  <div key={act.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{act.badge}</span>
                      <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-white dark:bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
                        {act.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{act.title}</p>
                    <p className="text-xs text-slate-400">{act.date}</p>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              {activities.length > 0 && (
                <button onClick={clearActivities} className="text-sm text-rose-600 hover:text-rose-700 font-medium">
                  Clear History
                </button>
              )}
              <button
                onClick={() => setShowActivityModal(false)}
                className="ml-auto px-4 py-2 bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-sm font-medium rounded-xl"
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

export default Dashboard;
