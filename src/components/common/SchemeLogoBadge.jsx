import React from "react";

/**
 * Verified Government Scheme Badge & Logo Component
 * 
 * Accurately sized with proper badge pill container and flexible text scaling
 * so initials and names fit cleanly without overflowing or clipping.
 */
export const SchemeLogoBadge = ({
  abbreviation = "MSME",
  category = "central",
  department = "",
  size = "md",
}) => {
  const isState = category === "state";

  // Distinct verified color schemes
  const badgeStyles = {
    PMEGP: {
      bg: "from-amber-600 to-amber-700",
      border: "border-amber-400/60",
      tag: "KVIC / MSME",
    },
    MUDRA: {
      bg: "from-blue-700 to-indigo-800",
      border: "border-blue-400/60",
      tag: "DFS / MOF",
    },
    NEEDS: {
      bg: "from-emerald-700 to-teal-800",
      border: "border-emerald-400/60",
      tag: "Govt of TN",
    },
    UYEGP: {
      bg: "from-cyan-700 to-teal-800",
      border: "border-cyan-400/60",
      tag: "DIC TN",
    },
    PMFME: {
      bg: "from-lime-700 to-emerald-800",
      border: "border-lime-400/60",
      tag: "MOFPI",
    },
    CGTMSE: {
      bg: "from-purple-700 to-indigo-900",
      border: "border-purple-400/60",
      tag: "SIDBI / MSME",
    },
    "PM VISHWAKARMA": {
      bg: "from-rose-700 to-red-800",
      border: "border-rose-400/60",
      tag: "Skill India",
    },
    "COIR VIKAS": {
      bg: "from-amber-800 to-yellow-900",
      border: "border-amber-500/60",
      tag: "Coir Board",
    },
  };

  const style = badgeStyles[abbreviation.toUpperCase()] || {
    bg: isState ? "from-emerald-700 to-teal-800" : "from-slate-700 to-slate-900",
    border: "border-slate-400/50",
    tag: isState ? "Tamil Nadu" : "Govt of India",
  };

  // Determine dynamic font size based on text length
  const abbr = abbreviation.trim();
  const getFontSize = () => {
    if (abbr.length <= 4) return "text-xs";
    if (abbr.length <= 6) return "text-[11px]";
    if (abbr.length <= 8) return "text-[9px]";
    return "text-[8px]";
  };

  return (
    <div
      className={`min-w-[56px] max-w-[64px] h-14 rounded-2xl bg-gradient-to-br ${style.bg} border ${style.border} flex flex-col items-center justify-center text-white shadow-sm shrink-0 px-1 py-1 transition-transform`}
      title={`${abbreviation} - ${style.tag}`}
    >
      <span
        className={`${getFontSize()} font-black tracking-tight leading-none text-center text-white drop-shadow-xs break-words max-w-full`}
      >
        {abbr}
      </span>
      <span className="text-[7.5px] tracking-tight uppercase font-bold text-white/90 text-center leading-tight mt-1 px-1 bg-black/20 rounded">
        {style.tag}
      </span>
    </div>
  );
};

export default SchemeLogoBadge;
