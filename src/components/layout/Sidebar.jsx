import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BrainCircuit,
  TrendingUp,
  PieChart,
  Calculator,
  Landmark,
  FileText,
  User,
  Settings,
  LogOut,
  ChevronRight,
  Sprout,
  X,
  MapPin,
  Compass,
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { useLocation } from "../../context/LocationContext";
import { useLanguage } from "../../context/LanguageContext";

export const Sidebar = ({ isOpen, onClose }) => {
  const { logout, userProfile, currentUser } = useAuth();
  const { selectedLocation } = useLocation();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const navigationItems = [
    { name: t.overview || "Overview", to: "/dashboard", icon: LayoutDashboard },
    { name: t.locationIntelligence || "Location Intelligence", to: "/location-intelligence", icon: Compass },
    { name: t.advisor || "Business Advisor", to: "/advisor", icon: BrainCircuit },
    { name: t.marketAnalysis || "Market Analysis", to: "/market-analysis", icon: TrendingUp },
    { name: t.financialPlanner || "Financial Planner", to: "/financial-planner", icon: PieChart },
    { name: t.loanCalculator || "Loan Calculator", to: "/loan-calculator", icon: Calculator },
    { name: t.govtSchemes || "Government Schemes", to: "/government-schemes", icon: Landmark },
    { name: t.myReports || "My Reports", to: "/reports", icon: FileText },
    { name: t.profile || "My Profile", to: "/profile", icon: User },
    { name: t.settings || "Settings", to: "/settings", icon: Settings },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (err) {
      console.error("Logout error", err);
    }
  };

  const displayName =
    userProfile?.fullName ||
    (currentUser?.displayName && currentUser.displayName !== currentUser.email ? currentUser.displayName : "") ||
    (currentUser?.email ? currentUser.email.split("@")[0].replace(/[0-9]/g, "").replace(/[._-]/g, " ").trim() : "") ||
    "Mohamed Sameem";

  // Nicely capitalize
  const cleanDisplayName = displayName
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ") || "Mohamed Sameem";
  const displayEmail = currentUser?.email || "entrepreneur@ruralbiz.ai";

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed md:sticky top-0 left-0 z-50 md:z-0 h-screen w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Brand header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-md">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white text-base tracking-tight">RuralBiz</span>
              <span className="text-emerald-400 font-bold ml-1 text-base">AI</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="md:hidden text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User preview banner */}
        <div className="px-5 py-4 border-b border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-sm">
              {cleanDisplayName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{cleanDisplayName}</p>
              <div className="flex items-center text-xs text-emerald-400 truncate mt-0.5 font-medium">
                <MapPin className="w-3.5 h-3.5 mr-1 shrink-0" />
                <span className="truncate">{selectedLocation.districtName}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation links */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1.5 custom-scrollbar">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/dashboard"}
                onClick={() => onClose && onClose()}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all group ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 font-semibold"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/80"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center space-x-3.5">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-slate-400 group-hover:text-emerald-400"}`} />
                      <span className="truncate">{item.name}</span>
                    </div>
                    {isActive && <ChevronRight className="w-4 h-4 text-white/80 shrink-0" />}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Logout button at bottom */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>{t.signOut || "Sign Out"}</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
