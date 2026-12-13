import React from "react";
import { Link } from "react-router-dom";
import { Sprout, Heart, ShieldCheck, Mail, Phone, MapPin } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold">
                <Sprout className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                RuralBiz <span className="text-emerald-400">AI</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Smart AI-Driven Hyper-Local Business Advisory and Financial Structuring Assistant for Rural Micro-Entrepreneurs across all 38 Districts of Tamil Nadu.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Advisory Modules</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/dashboard" className="hover:text-emerald-400 transition-colors">Advisor Hub</Link></li>
              <li><Link to="/business-form" className="hover:text-emerald-400 transition-colors">Business Setup Wizard</Link></li>
              <li><Link to="/market-analysis" className="hover:text-emerald-400 transition-colors">Statewide Market Analysis</Link></li>
              <li><Link to="/financial-planner" className="hover:text-emerald-400 transition-colors">Financial Outlay Planner</Link></li>
              <li><Link to="/loan-calculator" className="hover:text-emerald-400 transition-colors">Loan & EMI Calculator</Link></li>
              <li><Link to="/government-schemes" className="hover:text-emerald-400 transition-colors">TN & Central Schemes</Link></li>
            </ul>
          </div>

          {/* Contact / Region */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Statewide Coverage</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>All 38 Districts (Western, Northern, Central, Southern & Delta Regions)</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>support@ruralbiz.ai</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+91 1800-RURAL-BIZ</span>
              </li>
            </ul>
          </div>

          {/* Advisory Notice */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Advisory Notice</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Financial projections, scheme incentives (such as NEEDS, PMEGP, UYEGP), and district market indicators are structured to assist micro-enterprises. Always cross-verify formal sanctions with your local District Industries Centre (DIC) or lead bank.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} RuralBiz AI. All rights reserved.</p>
          <p className="flex items-center mt-2 sm:mt-0">
            Engineered with <Heart className="w-3.5 h-3.5 mx-1 text-emerald-400 fill-emerald-400" /> for Rural Micro-Entrepreneurs in Tamil Nadu
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
