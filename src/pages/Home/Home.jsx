import React from "react";
import { Link } from "react-router-dom";
import {
  Sprout,
  ArrowRight,
  TrendingUp,
  BrainCircuit,
  Calculator,
  Landmark,
  ShieldCheck,
  CheckCircle,
  MapPin,
  Building2,
  FileCheck2,
  ExternalLink,
  Sparkles,
  Award,
} from "lucide-react";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import useAuth from "../../hooks/useAuth";
import { useLanguage } from "../../context/LanguageContext";

export const Home = () => {
  const { isAuthenticated } = useAuth();
  const { lang } = useLanguage();

  const features = [
    {
      icon: BrainCircuit,
      title: "AI Business Advisory",
      description:
        "Hyper-local business intelligence calibrated across all 38 districts of Tamil Nadu, providing viability scores, local demand patterns, and SWOT matrices.",
    },
    {
      icon: TrendingUp,
      title: "District-Level Market Analysis",
      description:
        "Understand demand trends, consumer reach, competitive saturation, and sector opportunities specific to your chosen district and taluk.",
    },
    {
      icon: Calculator,
      title: "Financial Structuring & EMI",
      description:
        "Unified reducing-balance loan calculators, moratorium impact analysis, project outlay allocation, and amortization schedules.",
    },
    {
      icon: Landmark,
      title: "Tamil Nadu & Central Schemes",
      description:
        "Matched access to official MSME subsidies including NEEDS (up to ₹75L), UYEGP (25%), PMEGP (35%), Mudra, and PM Vishwakarma with verified document checklists.",
    },
  ];

  // Verified & transparent metrics
  const stats = [
    { value: "38", label: "Tamil Nadu Districts Covered" },
    { value: "14+", label: "Verified MSME Subsidy Schemes" },
    { value: "12+", label: "Rural Industry Sectors" },
    { value: "100%", label: "Reducing-Balance Amortization" },
  ];

  const steps = [
    {
      num: "01",
      title: "Select Your Tamil Nadu Location",
      desc: "Pick your district, taluk, and village to calibrate local market dynamics, raw material clusters, and DIC district benefits.",
    },
    {
      num: "02",
      title: "AI Business Feasibility & SWOT",
      desc: "Evaluate your proposed trade (agro, handloom, coir, food processing) with hyper-local risk assessment and growth recommendations.",
    },
    {
      num: "03",
      title: "Structure Capital & Subsidies",
      desc: "Compute your reducing-balance EMI, balance own equity with bank debt, and target eligible Tamil Nadu state and central subsidies.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Hero Container with Madras High Court architectural background */}
      <div className="relative min-h-[92vh] flex flex-col justify-between">
        {/* Madras High Court Background in its bright natural vivid colors */}
        <div
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat pointer-events-none"
          style={{
            backgroundImage: "url('/madras-high-court.jpg')",
            backgroundPosition: "center center",
          }}
          aria-hidden="true"
        >
          {/* Subtle natural vignette that retains bright red domes, green trees and blue sky */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-slate-950/45" />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-transparent to-slate-950/90" />
        </div>

        {/* Transparent glass navbar */}
        <Navbar />

        {/* Hero Content Section with readable backdrop glass panels */}
        <section className="relative z-10 flex-1 flex flex-col justify-center pt-8 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full text-center">
          {/* Tamil Nadu Government-Grade Platform Pill */}
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-slate-950/70 border border-emerald-400/50 backdrop-blur-md text-emerald-300 text-xs font-semibold mb-6 sm:mb-8 mx-auto shadow-xl transition-all hover:border-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span className="tracking-wide">Statewide Platform • All 38 Districts of Tamil Nadu</span>
          </div>

          {/* Main Heading: Pure White with Emerald-to-Cyan Gradient for Tamil Nadu & text drop shadow */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.15] text-[#FFFFFF] max-w-5xl mx-auto [text-shadow:_0_2px_12px_rgb(0_0_0_/_80%)]">
            Empowering Rural Entrepreneurs Across{" "}
            <span className="bg-gradient-to-r from-[#00D6A3] via-[#14E5BE] to-[#22D3EE] bg-clip-text text-transparent inline-block drop-shadow-md">
              Tamil Nadu
            </span>{" "}
            with AI
          </h1>

          {/* Description with enhanced contrast backdrop */}
          <div className="mt-6 max-w-3xl mx-auto">
            <p className="inline-block px-4 py-1.5 rounded-xl bg-slate-950/40 backdrop-blur-sm text-base sm:text-lg md:text-xl text-[#F1F5F9] leading-relaxed font-medium [text-shadow:_0_1px_8px_rgb(0_0_0_/_90%)]">
              Discover business opportunities, analyze district-level markets, explore government schemes, and plan your finances with intelligent AI-powered advisory.
            </p>
          </div>

          {/* Call to Actions */}
          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to={isAuthenticated ? "/dashboard" : "/register"}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-base shadow-2xl shadow-emerald-500/30 transition-all hover:scale-105 active:scale-95 flex items-center justify-center space-x-2.5 cursor-pointer ring-2 ring-emerald-300/40"
            >
              <span>{isAuthenticated ? "Go to Dashboard" : "Get Started Free"}</span>
              <ArrowRight className="w-5 h-5 text-slate-950" />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto px-8 py-4 rounded-xl border border-white/30 hover:border-white/60 bg-slate-950/60 hover:bg-slate-900/80 backdrop-blur-md text-white font-semibold text-base transition-all shadow-xl"
            >
              Explore Features
            </a>
          </div>

          {/* Statistics Section: Semi-transparent glassmorphism cards */}
          <div className="mt-14 sm:mt-20 grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5 max-w-5xl mx-auto w-full">
            {stats.map((s, idx) => (
              <div
                key={idx}
                className="p-4 sm:p-5 rounded-2xl bg-slate-950/60 backdrop-blur-md border border-white/15 hover:border-emerald-400/50 hover:bg-slate-950/80 transition-all duration-300 shadow-xl group text-center"
              >
                <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-emerald-400 to-cyan-300 bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-200">
                  {s.value}
                </div>
                <div className="text-xs sm:text-sm text-slate-200 font-medium mt-1 leading-snug">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Features Grid */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs uppercase tracking-widest text-emerald-400 font-bold">
            Statewide Advisory Capabilities
          </h2>
          <p className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Comprehensive Support from Ideation to Sanction
          </p>
          <p className="mt-3 text-slate-400 text-sm sm:text-base">
            Everything a rural Tamil Nadu entrepreneur needs to start, finance, and expand a local enterprise.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-900 transition-all hover:-translate-y-1 group flex flex-col justify-between shadow-lg"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/60 border-y border-slate-800">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-xs uppercase tracking-widest text-emerald-400 font-bold">The Advisory Process</h2>
            <p className="mt-2 text-3xl font-bold text-white">Three Steps to Rural Enterprise Success</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((st, i) => (
              <div key={i} className="relative p-6 sm:p-8 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all">
                <span className="text-5xl font-extrabold text-slate-800 absolute top-4 right-4 select-none">
                  {st.num}
                </span>
                <div className="relative z-10">
                  <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold mb-3 border border-emerald-500/20">
                    Step {st.num}
                  </span>
                  <h3 className="text-lg font-bold text-white mb-2">{st.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{st.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-emerald-950/70 via-slate-900 to-slate-950 border border-emerald-500/30 shadow-2xl">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white">
            Ready to start your business in Tamil Nadu?
          </h2>
          <p className="mt-3 text-slate-300 max-w-2xl mx-auto text-sm sm:text-base">
            Sign up today to explore district-specific feasibility reports, calculate loan EMIs, and unlock government subsidies.
          </p>
          <div className="mt-8">
            <Link
              to="/register"
              className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-bold shadow-lg transition-all hover:scale-105 cursor-pointer"
            >
              <span>Get Started Immediately</span>
              <ArrowRight className="w-5 h-5 text-slate-950" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
