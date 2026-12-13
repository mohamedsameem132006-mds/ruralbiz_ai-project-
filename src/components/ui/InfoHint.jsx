import React, { useState } from "react";
import { HelpCircle } from "lucide-react";

export const InfoHint = ({ term, explanation, className = "" }) => {
  const [open, setOpen] = useState(false);

  return (
    <span className={`relative inline-flex items-center gap-1 ${className}`}>
      <span className="cursor-help border-b border-dotted border-slate-400 dark:border-slate-500">
        {term}
      </span>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="text-slate-400 hover:text-emerald-500 transition-colors p-0.5 rounded cursor-pointer"
        aria-label={`What is ${term}?`}
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div className="absolute bottom-full left-0 mb-2 w-64 z-50 p-3 bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-700 text-xs leading-relaxed pointer-events-none">
          <p className="font-bold text-emerald-400 mb-1">{term}</p>
          <p className="text-slate-200">{explanation}</p>
        </div>
      )}
    </span>
  );
};
