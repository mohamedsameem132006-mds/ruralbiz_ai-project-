import React from "react";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";

export const StatCard = ({
  title,
  value,
  subtext,
  icon: Icon,
  trend = null, // { value: "+12%", direction: "up" | "down" | "neutral", label: "vs last month" }
  color = "emerald", // "emerald" | "blue" | "amber" | "purple" | "rose"
  onClick = null,
  className = "",
}) => {
  const colorMap = {
    emerald: {
      bg: "bg-emerald-500/10",
      text: "text-emerald-500 dark:text-emerald-400",
      border: "border-emerald-500/20",
    },
    blue: {
      bg: "bg-sky-500/10",
      text: "text-sky-500 dark:text-sky-400",
      border: "border-sky-500/20",
    },
    amber: {
      bg: "bg-amber-500/10",
      text: "text-amber-500 dark:text-amber-400",
      border: "border-amber-500/20",
    },
    purple: {
      bg: "bg-purple-500/10",
      text: "text-purple-500 dark:text-purple-400",
      border: "border-purple-500/20",
    },
    rose: {
      bg: "bg-rose-500/10",
      text: "text-rose-500 dark:text-rose-400",
      border: "border-rose-500/20",
    },
  };

  const scheme = colorMap[color] || colorMap.emerald;

  return (
    <div
      onClick={onClick}
      className={`rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all duration-200 ${
        onClick ? "cursor-pointer hover:border-emerald-500/40" : ""
      } ${className}`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </div>
        </div>
        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center ${scheme.bg} ${scheme.text} border ${scheme.border}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(subtext || trend) && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
          {subtext && (
            <span className="text-slate-500 dark:text-slate-400 truncate">
              {subtext}
            </span>
          )}
          {trend && (
            <span
              className={`inline-flex items-center gap-0.5 font-semibold shrink-0 ml-2 ${
                trend.direction === "up"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : trend.direction === "down"
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {trend.direction === "up" && <ArrowUpRight className="w-3.5 h-3.5" />}
              {trend.direction === "down" && <ArrowDownRight className="w-3.5 h-3.5" />}
              {trend.direction === "neutral" && <Minus className="w-3.5 h-3.5" />}
              <span>{trend.value}</span>
              {trend.label && (
                <span className="text-[11px] font-normal text-slate-400 ml-0.5">
                  {trend.label}
                </span>
              )}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
