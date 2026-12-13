import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sprout, LogIn, UserPlus, LayoutDashboard, LogOut, Menu, X, Languages } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { useLanguage } from "../../context/LanguageContext";

export const Navbar = () => {
  const { isAuthenticated, logout } = useAuth();
  const { lang, toggleLanguage } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-slate-950/70 backdrop-blur-md border-b border-white/10 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-200">
              <Sprout className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                RuralBiz <span className="text-emerald-400">AI</span>
              </span>
              <p className="text-[10px] text-slate-400 font-medium hidden sm:block">
                Tamil Nadu Rural Enterprise Intelligence
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-6 text-sm font-medium text-slate-300">
            <Link to="/" className="hover:text-emerald-400 transition-colors">
              {lang === "ta" ? "முகப்பு" : "Home"}
            </Link>
            <a href="#features" className="hover:text-emerald-400 transition-colors">
              {lang === "ta" ? "சிறப்பம்சங்கள்" : "Features"}
            </a>
            <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">
              {lang === "ta" ? "செயல்படும் முறை" : "How It Works"}
            </a>
            <Link to="/government-schemes" className="hover:text-emerald-400 transition-colors font-bold text-emerald-400">
              {lang === "ta" ? "மானியம் & கடன்" : "TN Schemes"}
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-3">
            {/* Tamil / English Toggle Button */}
            <button
              onClick={toggleLanguage}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-emerald-500/50 bg-slate-800/80 text-xs font-semibold text-emerald-400 transition-all hover:bg-slate-800"
              title="Toggle English / தமிழ்"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{lang === "en" ? "தமிழ்" : "English"}</span>
            </button>

            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-md shadow-emerald-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{lang === "ta" ? "முகப்பு அறை" : "Dashboard"}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-white text-sm transition-all"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{lang === "ta" ? "வெளியேறு" : "Logout"}</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg text-sm font-medium text-slate-200 hover:text-white hover:bg-slate-800/80 transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{lang === "ta" ? "உள்நுழை" : "Login"}</span>
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-sm font-semibold shadow-md shadow-emerald-600/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{lang === "ta" ? "தொடங்கு" : "Get Started"}</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="md:hidden flex items-center space-x-2">
            <button
              onClick={toggleLanguage}
              className="px-2 py-1 rounded bg-slate-800 text-xs font-bold text-emerald-400 border border-slate-700"
            >
              {lang === "en" ? "தமிழ்" : "EN"}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden px-4 pt-2 pb-6 space-y-3 bg-slate-900 border-b border-slate-800">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            {lang === "ta" ? "முகப்பு" : "Home"}
          </Link>
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            {lang === "ta" ? "சிறப்பம்சங்கள்" : "Features"}
          </a>
          <a
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            {lang === "ta" ? "செயல்படும் முறை" : "How It Works"}
          </a>
          <Link
            to="/government-schemes"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-bold text-emerald-400 hover:bg-slate-800"
          >
            {lang === "ta" ? "மானியம் & கடன்" : "TN Government Schemes"}
          </Link>
          <div className="pt-4 border-t border-slate-800 space-y-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg bg-emerald-600 text-white font-medium text-sm"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 font-medium text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-200 font-medium text-sm"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg bg-emerald-600 text-white font-medium text-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Get Started</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
