import React from "react";

export const SkeletonLoader = ({
  variant = "card", // "card" | "text" | "chart" | "stat"
  count = 1,
  className = "",
}) => {
  const renderItem = (idx) => {
    if (variant === "text") {
      return (
        <div key={idx} className={`space-y-2 animate-pulse ${className}`}>
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
        </div>
      );
    }

    if (variant === "stat") {
      return (
        <div
          key={idx}
          className={`rounded-2xl border border-slate-200 dark:border-slate-800 p-5 bg-white dark:bg-slate-900 animate-pulse space-y-3 ${className}`}
        >
          <div className="flex justify-between items-center">
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-20"></div>
            <div className="w-10 h-10 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
          </div>
          <div className="h-7 bg-slate-200 dark:bg-slate-800 rounded w-28"></div>
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-36 pt-2"></div>
        </div>
      );
    }

    if (variant === "chart") {
      return (
        <div
          key={idx}
          className={`rounded-2xl border border-slate-200 dark:border-slate-800 p-6 bg-white dark:bg-slate-900 animate-pulse space-y-4 ${className}`}
        >
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-40"></div>
          <div className="h-64 bg-slate-100 dark:bg-slate-800/50 rounded-xl flex items-end p-4 gap-4">
            <div className="h-2/5 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
            <div className="h-4/5 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
            <div className="h-3/5 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
            <div className="h-full bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
            <div className="h-2/3 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
          </div>
        </div>
      );
    }

    // Default card
    return (
      <div
        key={idx}
        className={`rounded-2xl border border-slate-200 dark:border-slate-800 p-6 bg-white dark:bg-slate-900 animate-pulse space-y-4 ${className}`}
      >
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
        <div className="space-y-2">
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-5/6"></div>
        </div>
        <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-xl w-28"></div>
      </div>
    );
  };

  return (
    <>
      {Array.from({ length: count }).map((_, idx) => renderItem(idx))}
    </>
  );
};
