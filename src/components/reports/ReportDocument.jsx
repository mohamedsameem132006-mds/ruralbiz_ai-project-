import React from "react";
import { formatINR } from "../../utils/finance";
import {
  calculateLoanDetails,
  calculateSubsidy,
  calculateDSCR,
  calculateBreakEven,
  calculatePaybackPeriod,
} from "../../utils/finance";

/**
 * ReportDocument - Standalone A4 Print-Ready Document
 * 
 * Strict specifications:
 * - 210mm wide on print, pure white background, dark high-contrast typography
 * - Never theme-dependent (same in light/dark mode)
 * - Authentic Tamil Nadu palette: Maroon (#7A1F2B), Gold (#D9A21B), Indigo (#1E2A5E), Green (#2E7D4F)
 * - Break-inside: avoid on all sections, tables, metric boxes, and charts
 * - Static 5-year financial projection SVG chart
 */
export const ReportDocument = React.forwardRef(({ report, language = "en" }, ref) => {
  if (!report) return null;

  const isTamil = language === "ta";

  // Financial normalization via single source of truth (finance.js)
  const totalCost = Number(report.totalCost) || 50000;
  
  // Clean parse own capital / promoter margin
  let promoterMargin = 0;
  if (typeof report.capital === "number") {
    promoterMargin = report.capital;
  } else if (typeof report.capital === "string") {
    const cleaned = report.capital.replace(/[^0-9.]/g, "");
    promoterMargin = parseFloat(cleaned) || Math.round(totalCost * 0.1);
  } else {
    promoterMargin = Math.round(totalCost * 0.1);
  }

  // Calculate subsidy using deterministic rule engine
  const subsidyRule = calculateSubsidy(
    report.subsidy || "PMEGP",
    report.category || "General",
    report.locationType || "Rural",
    totalCost,
    report.sector || "manufacturing"
  );

  const subsidyAmount = Number(report.subsidyAmount) || subsidyRule.subsidyAmount || 0;
  
  // Strict Bank Loan calculation: Project Cost - Margin - Subsidy
  const calculatedLoan = Math.max(0, totalCost - promoterMargin - subsidyAmount);
  const loanAmount = report.loanRequired !== undefined && report.loanRequired !== null
    ? Number(report.loanRequired)
    : calculatedLoan;

  const interestRate = Number(report.interestRate) || 9.5;
  const tenureYears = Number(report.tenureYears) || 5;

  const loanDetails = calculateLoanDetails({
    principal: loanAmount,
    annualRate: interestRate,
    tenureYears: tenureYears,
    moratoriumMonths: Number(report.moratoriumMonths) || 0,
  });

  const monthlyEMI = loanAmount > 0 ? loanDetails.monthlyEMI : 0;
  const totalInterest = loanAmount > 0 ? loanDetails.totalInterest : 0;
  const totalRepayment = loanAmount > 0 ? loanDetails.totalRepayment : 0;

  // Operating Projections
  const annualRevenueEst = totalCost * 1.8;
  const annualExpensesEst = totalCost * 1.25;
  const annualNOI = annualRevenueEst - annualExpensesEst;
  const annualDebtService = monthlyEMI * 12;

  const dscrData = calculateDSCR(annualNOI, annualDebtService);
  const breakEvenData = calculateBreakEven(totalCost * 0.35, annualRevenueEst, totalCost * 0.9);
  const paybackData = calculatePaybackPeriod(totalCost, annualNOI - annualDebtService);

  // 5-Year Projection Projections
  const projectionYears = [1, 2, 3, 4, 5].map((yr) => {
    const rev = Math.round(annualRevenueEst * Math.pow(1.12, yr - 1));
    const exp = Math.round(annualExpensesEst * Math.pow(1.08, yr - 1));
    const profit = rev - exp - (loanAmount > 0 ? annualDebtService : 0);
    return { year: `Year ${yr}`, revenue: rev, expenses: exp, netProfit: profit };
  });

  // Funding Breakdown Percentages
  const ownMarginPct = totalCost > 0 ? Math.round((promoterMargin / totalCost) * 100) : 10;
  const subsidyPct = totalCost > 0 ? Math.round((subsidyAmount / totalCost) * 100) : 0;
  const bankLoanPct = Math.max(0, 100 - ownMarginPct - subsidyPct);

  // Reference Code
  const reportId = report.id || `RB-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const generatedDate = report.date || new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  // Viability Score & Rating
  const viabilityScoreNum = parseInt(report.viability) || 86;
  let viabilityRating = "Good (Recommended)";
  let viabilityBadgeColor = "#2E7D4F"; // Green

  if (viabilityScoreNum < 65) {
    viabilityRating = "Poor (High Risk)";
    viabilityBadgeColor = "#B3261E"; // Red
  } else if (viabilityScoreNum < 75) {
    viabilityRating = "Risky (Requires Mitigation)";
    viabilityBadgeColor = "#C77700"; // Amber
  }

  return (
    <div
      ref={ref}
      id="ruralbiz-report-document"
      className="report-document-sheet"
      style={{
        width: "100%",
        maxWidth: "210mm",
        margin: "0 auto",
        backgroundColor: "#FFFFFF",
        color: "#1F1A17",
        fontFamily: "'Inter', 'Noto Sans Tamil', system-ui, sans-serif",
        boxSizing: "border-box",
        padding: "0",
        position: "relative",
      }}
    >
      {/* =========================================================================
          HEADER BAND (TEMPLE MAROON & MANJAL GOLD STRIP)
         ========================================================================= */}
      <div
        style={{
          backgroundColor: "#7A1F2B",
          color: "#FFFFFF",
          padding: "20px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          {/* Logo Mark */}
          <div
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "10px",
              backgroundColor: "#D9A21B",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
              color: "#1E2A5E",
              fontWeight: "900",
              fontSize: "20px",
            }}
          >
            🌱
          </div>
          <div>
            <div style={{ fontSize: "18px", fontWeight: "800", letterSpacing: "0.5px" }}>
              RuralBiz AI
            </div>
            <div style={{ fontSize: "11px", color: "#FBF1D6", letterSpacing: "0.3px", marginTop: "1px" }}>
              {isTamil ? "தமிழ்நாடு ஊரக தொழில் நுண்ணறிவு தளம்" : "Tamil Nadu Rural Enterprise Intelligence Platform"}
            </div>
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <div
            style={{
              display: "inline-block",
              backgroundColor: "rgba(255,255,255,0.15)",
              padding: "4px 10px",
              borderRadius: "6px",
              fontSize: "10px",
              fontWeight: "700",
              letterSpacing: "0.5px",
              textTransform: "uppercase",
              border: "1px solid rgba(255,255,255,0.25)",
            }}
          >
            {isTamil ? "தொழில் சாத்தியக்கூறு அறிக்கை" : "Business Viability Report"}
          </div>
          <div style={{ fontSize: "11px", color: "#FBF1D6", marginTop: "4px", fontFamily: "monospace" }}>
            Ref: {reportId}
          </div>
          <div style={{ fontSize: "10px", color: "#E8EAF4" }}>
            Date: {generatedDate}
          </div>
        </div>
      </div>

      {/* Gold & Maroon Karai Stripe */}
      <div
        style={{
          height: "5px",
          background: "linear-gradient(90deg, #D9A21B 0%, #D9A21B 40%, #5E1520 40%, #5E1520 60%, #D9A21B 60%, #D9A21B 100%)",
          backgroundSize: "24px 5px",
        }}
      />

      {/* DOCUMENT BODY */}
      <div style={{ padding: "24px 28px" }}>
        {/* =========================================================================
            TITLE BLOCK
           ========================================================================= */}
        <div
          style={{
            borderBottom: "2px solid #E3D9C6",
            paddingBottom: "16px",
            marginBottom: "20px",
            pageBreakInside: "avoid",
            breakInside: "avoid",
          }}
        >
          <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "6px" }}>
            <span
              style={{
                fontSize: "10px",
                fontWeight: "700",
                textTransform: "uppercase",
                padding: "3px 8px",
                borderRadius: "4px",
                backgroundColor: "#F6E7E9",
                color: "#7A1F2B",
                border: "1px solid #E3D9C6",
              }}
            >
              {report.category || "Micro-Enterprise"}
            </span>
            <span
              style={{
                fontSize: "10px",
                fontWeight: "600",
                padding: "3px 8px",
                borderRadius: "4px",
                backgroundColor: "#E8EAF4",
                color: "#1E2A5E",
              }}
            >
              {report.tierLabel || "Detailed Project Report (DPR)"}
            </span>
          </div>

          <h1
            style={{
              fontSize: "22px",
              fontWeight: "800",
              color: "#1F1A17",
              margin: "4px 0 6px 0",
              lineHeight: "1.3",
            }}
          >
            {report.title}
          </h1>

          <div
            style={{
              fontSize: "12px",
              color: "#6B6258",
              display: "flex",
              flexWrap: "wrap",
              gap: "14px",
              alignItems: "center",
            }}
          >
            <span>
              📍 <strong>Location:</strong> {report.district || "Tamil Nadu"} District
              {report.taluk ? `, ${report.taluk} Taluk` : ""}
            </span>
            <span>•</span>
            <span>
              🏛️ <strong>Jurisdiction:</strong> {report.locationType || "Rural / Panchayat"}
            </span>
            <span>•</span>
            <span>
              👥 <strong>Category:</strong> {report.promoterCategory || "General / OBC / Special"}
            </span>
          </div>
        </div>

        {/* =========================================================================
            4 KEY METRIC BOXES
           ========================================================================= */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "12px",
            marginBottom: "22px",
            pageBreakInside: "avoid",
            breakInside: "avoid",
          }}
        >
          <div
            style={{
              padding: "12px 14px",
              backgroundColor: "#FBF7EF",
              borderRadius: "8px",
              border: "1px solid #E3D9C6",
            }}
          >
            <div style={{ fontSize: "10px", color: "#6B6258", fontWeight: "600", textTransform: "uppercase" }}>
              Total Project Cost
            </div>
            <div style={{ fontSize: "18px", fontWeight: "800", color: "#1F1A17", marginTop: "3px" }}>
              {formatINR(totalCost)}
            </div>
            <div style={{ fontSize: "10px", color: "#6B6258", marginTop: "2px" }}>
              Capital + Working Cap
            </div>
          </div>

          <div
            style={{
              padding: "12px 14px",
              backgroundColor: "#FBF7EF",
              borderRadius: "8px",
              border: "1px solid #E3D9C6",
            }}
          >
            <div style={{ fontSize: "10px", color: "#6B6258", fontWeight: "600", textTransform: "uppercase" }}>
              Monthly Bank EMI
            </div>
            <div style={{ fontSize: "18px", fontWeight: "800", color: "#7A1F2B", marginTop: "3px" }}>
              {loanAmount > 0 ? formatINR(monthlyEMI) : "₹0 (No Debt)"}
            </div>
            <div style={{ fontSize: "10px", color: "#6B6258", marginTop: "2px" }}>
              {loanAmount > 0 ? `@ ${interestRate}% for ${tenureYears} Yrs` : "Self-Funded Project"}
            </div>
          </div>

          <div
            style={{
              padding: "12px 14px",
              backgroundColor: "#FBF7EF",
              borderRadius: "8px",
              border: "1px solid #E3D9C6",
            }}
          >
            <div style={{ fontSize: "10px", color: "#6B6258", fontWeight: "600", textTransform: "uppercase" }}>
              Expected Subsidy
            </div>
            <div style={{ fontSize: "18px", fontWeight: "800", color: "#2E7D4F", marginTop: "3px" }}>
              {subsidyAmount > 0 ? formatINR(subsidyAmount) : "N/A (Loan Only)"}
            </div>
            <div style={{ fontSize: "10px", color: "#2E7D4F", marginTop: "2px", fontWeight: "600" }}>
              {subsidyAmount > 0 ? `${subsidyPct}% Capital Grant` : "MUDRA Support"}
            </div>
          </div>

          <div
            style={{
              padding: "12px 14px",
              backgroundColor: "#FBF7EF",
              borderRadius: "8px",
              border: "1px solid #E3D9C6",
            }}
          >
            <div style={{ fontSize: "10px", color: "#6B6258", fontWeight: "600", textTransform: "uppercase" }}>
              Viability Score
            </div>
            <div style={{ fontSize: "18px", fontWeight: "800", color: viabilityBadgeColor, marginTop: "3px" }}>
              {viabilityScoreNum} / 100
            </div>
            <div style={{ fontSize: "10px", color: viabilityBadgeColor, marginTop: "2px", fontWeight: "700" }}>
              {viabilityRating}
            </div>
          </div>
        </div>

        {/* =========================================================================
            SECTION 1: FUNDING STRUCTURE (STACKED BAR)
           ========================================================================= */}
        <div
          style={{
            marginBottom: "20px",
            padding: "14px",
            backgroundColor: "#FFFFFF",
            borderRadius: "8px",
            border: "1px solid #E3D9C6",
            pageBreakInside: "avoid",
            breakInside: "avoid",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <h3 style={{ fontSize: "12px", fontWeight: "800", textTransform: "uppercase", color: "#1E2A5E", margin: 0 }}>
              1. Project Capital & Funding Structure
            </h3>
            <span style={{ fontSize: "11px", color: "#6B6258", fontWeight: "600" }}>
              Total: {formatINR(totalCost)}
            </span>
          </div>

          {/* Stacked Progress Bar */}
          <div
            style={{
              height: "18px",
              borderRadius: "6px",
              overflow: "hidden",
              display: "flex",
              backgroundColor: "#E3D9C6",
              marginBottom: "10px",
            }}
          >
            {ownMarginPct > 0 && (
              <div
                style={{
                  width: `${ownMarginPct}%`,
                  backgroundColor: "#D9A21B",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#1F1A17",
                  fontSize: "9px",
                  fontWeight: "800",
                }}
              >
                {ownMarginPct}%
              </div>
            )}
            {subsidyPct > 0 && (
              <div
                style={{
                  width: `${subsidyPct}%`,
                  backgroundColor: "#2E7D4F",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFFFFF",
                  fontSize: "9px",
                  fontWeight: "800",
                }}
              >
                {subsidyPct}%
              </div>
            )}
            {bankLoanPct > 0 && (
              <div
                style={{
                  width: `${bankLoanPct}%`,
                  backgroundColor: "#1E2A5E",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFFFFF",
                  fontSize: "9px",
                  fontWeight: "800",
                }}
              >
                {bankLoanPct}%
              </div>
            )}
          </div>

          {/* Legend */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", fontSize: "11px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ width: "10px", height: "10px", backgroundColor: "#D9A21B", borderRadius: "2px" }} />
              <span>
                <strong>Own Margin:</strong> {formatINR(promoterMargin)} ({ownMarginPct}%)
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ width: "10px", height: "10px", backgroundColor: "#2E7D4F", borderRadius: "2px" }} />
              <span>
                <strong>Subsidy:</strong> {formatINR(subsidyAmount)} ({subsidyPct}%)
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ width: "10px", height: "10px", backgroundColor: "#1E2A5E", borderRadius: "2px" }} />
              <span>
                <strong>Bank Loan:</strong> {formatINR(loanAmount)} ({bankLoanPct}%)
              </span>
            </div>
          </div>

          {loanAmount === 0 && (
            <div
              style={{
                marginTop: "10px",
                padding: "6px 10px",
                backgroundColor: "#FBF1D6",
                borderRadius: "4px",
                fontSize: "10px",
                color: "#B88512",
                fontWeight: "600",
              }}
            >
              ℹ️ <strong>Note on Zero Bank Debt:</strong> Because this micro-enterprise has a modest project cost ({formatINR(totalCost)}), it can be executed 100% via promoter capital without taking on high-interest commercial bank debt.
            </div>
          )}
        </div>

        {/* =========================================================================
            SECTION 2: MATCHED GOVERNMENT SCHEME SUPPORT
           ========================================================================= */}
        <div
          style={{
            marginBottom: "20px",
            padding: "14px",
            backgroundColor: "#FBF7EF",
            borderRadius: "8px",
            border: "1px solid #E3D9C6",
            pageBreakInside: "avoid",
            breakInside: "avoid",
          }}
        >
          <h3 style={{ fontSize: "12px", fontWeight: "800", textTransform: "uppercase", color: "#7A1F2B", margin: "0 0 8px 0" }}>
            2. Matched Tamil Nadu & Central Government Schemes
          </h3>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "14px" }}>
            <div>
              <div style={{ fontSize: "13px", fontWeight: "700", color: "#1F1A17" }}>
                {report.subsidy || subsidyRule.scheme || "PMEGP / UYEGP Scheme"}
              </div>
              <p style={{ fontSize: "11px", color: "#6B6258", margin: "4px 0 0 0", lineHeight: "1.4" }}>
                {subsidyRule.description || "Capital subsidy is credited as a back-ended grant against the term loan under official MSME guidelines."}
              </p>
            </div>

            <div
              style={{
                backgroundColor: "#FFFFFF",
                padding: "8px 12px",
                borderRadius: "6px",
                border: "1px solid #E3D9C6",
                textAlign: "right",
                shrink: 0,
              }}
            >
              <div style={{ fontSize: "9px", color: "#6B6258", fontWeight: "600" }}>ESTIMATED SUBSIDY</div>
              <div style={{ fontSize: "15px", fontWeight: "800", color: "#2E7D4F" }}>
                {formatINR(subsidyAmount)}
              </div>
              <div style={{ fontSize: "9px", color: "#6B6258" }}>
                Cap: {subsidyRule.maxCap ? formatINR(subsidyRule.maxCap) : "Per Rule"}
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            SECTION 3: FINANCIAL SUMMARY MATRIX TABLE
           ========================================================================= */}
        <div
          style={{
            marginBottom: "22px",
            pageBreakInside: "avoid",
            breakInside: "avoid",
          }}
        >
          <h3 style={{ fontSize: "12px", fontWeight: "800", textTransform: "uppercase", color: "#1E2A5E", margin: "0 0 8px 0" }}>
            3. Comprehensive Financial Metrics Table
          </h3>

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "11px",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#1E2A5E", color: "#FFFFFF" }}>
                <th style={{ padding: "7px 10px", textAlign: "left", borderRadius: "4px 0 0 0" }}>Metric</th>
                <th style={{ padding: "7px 10px", textAlign: "right" }}>Value</th>
                <th style={{ padding: "7px 10px", textAlign: "left" }}>Appraisal Parameter</th>
                <th style={{ padding: "7px 10px", textAlign: "right", borderRadius: "0 4px 0 0" }}>Benchmark / Status</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid #E3D9C6", backgroundColor: "#FFFFFF" }}>
                <td style={{ padding: "6px 10px", fontWeight: "600" }}>Capital Expenditure (Capex)</td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontWeight: "700" }}>{formatINR(totalCost * 0.75)}</td>
                <td style={{ padding: "6px 10px", color: "#6B6258" }}>Machinery, Tooling & Setup</td>
                <td style={{ padding: "6px 10px", textAlign: "right", color: "#2E7D4F", fontWeight: "600" }}>75% of Project</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #E3D9C6", backgroundColor: "#FBF7EF" }}>
                <td style={{ padding: "6px 10px", fontWeight: "600" }}>Working Capital Reserve</td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontWeight: "700" }}>{formatINR(totalCost * 0.25)}</td>
                <td style={{ padding: "6px 10px", color: "#6B6258" }}>Raw material (3 months buffer)</td>
                <td style={{ padding: "6px 10px", textAlign: "right", color: "#2E7D4F", fontWeight: "600" }}>25% of Project</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #E3D9C6", backgroundColor: "#FFFFFF" }}>
                <td style={{ padding: "6px 10px", fontWeight: "600" }}>Bank Loan Principal</td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontWeight: "700", color: "#7A1F2B" }}>{formatINR(loanAmount)}</td>
                <td style={{ padding: "6px 10px", color: "#6B6258" }}>Sanctioned Term Loan</td>
                <td style={{ padding: "6px 10px", textAlign: "right" }}>{loanAmount > 0 ? `${tenureYears} Yrs @ ${interestRate}%` : "No Debt"}</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #E3D9C6", backgroundColor: "#FBF7EF" }}>
                <td style={{ padding: "6px 10px", fontWeight: "600" }}>Monthly Reducing EMI</td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontWeight: "800", color: "#7A1F2B" }}>{formatINR(monthlyEMI)}</td>
                <td style={{ padding: "6px 10px", color: "#6B6258" }}>Debt Service Burden</td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontWeight: "600" }}>{loanAmount > 0 ? `${tenureYears * 12} Installments` : "Nil"}</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #E3D9C6", backgroundColor: "#FFFFFF" }}>
                <td style={{ padding: "6px 10px", fontWeight: "600" }}>Total Interest Repayment</td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontWeight: "700" }}>{formatINR(totalInterest)}</td>
                <td style={{ padding: "6px 10px", color: "#6B6258" }}>Cost of Debt Financing</td>
                <td style={{ padding: "6px 10px", textAlign: "right" }}>Total Repay: {formatINR(totalRepayment)}</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #E3D9C6", backgroundColor: "#FBF7EF" }}>
                <td style={{ padding: "6px 10px", fontWeight: "600" }}>Debt Service Coverage (DSCR)</td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontWeight: "800", color: dscrData.color === "emerald" ? "#2E7D4F" : "#C77700" }}>
                  {loanAmount > 0 ? `${dscrData.dscr}x` : "99.0x (No Debt)"}
                </td>
                <td style={{ padding: "6px 10px", color: "#6B6258" }}>Net Operating Cash / EMI</td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontWeight: "700", color: "#2E7D4F" }}>{dscrData.rating}</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #E3D9C6", backgroundColor: "#FFFFFF" }}>
                <td style={{ padding: "6px 10px", fontWeight: "600" }}>Break-Even Horizon</td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontWeight: "700" }}>{report.breakEven || `${breakEvenData.breakEvenMonths} Months`}</td>
                <td style={{ padding: "6px 10px", color: "#6B6258" }}>Fixed Cost Amortization</td>
                <td style={{ padding: "6px 10px", textAlign: "right", color: "#2E7D4F", fontWeight: "600" }}>Margin of Safety: {breakEvenData.marginOfSafety}%</td>
              </tr>
              <tr style={{ backgroundColor: "#FBF7EF" }}>
                <td style={{ padding: "6px 10px", fontWeight: "600" }}>Capital Payback Period</td>
                <td style={{ padding: "6px 10px", textAlign: "right", fontWeight: "700" }}>{paybackData.formatted || "1.8 Years"}</td>
                <td style={{ padding: "6px 10px", color: "#6B6258" }}>Full Equity Recoupment</td>
                <td style={{ padding: "6px 10px", textAlign: "right", color: "#2E7D4F", fontWeight: "600" }}>Fast Recovery</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* =========================================================================
            SECTION 4: 5-YEAR PROJECTION CHART (STATIC SVG FOR ACCURATE PRINT)
           ========================================================================= */}
        <div
          style={{
            marginBottom: "22px",
            padding: "14px",
            backgroundColor: "#FFFFFF",
            borderRadius: "8px",
            border: "1px solid #E3D9C6",
            pageBreakInside: "avoid",
            breakInside: "avoid",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <h3 style={{ fontSize: "12px", fontWeight: "800", textTransform: "uppercase", color: "#1E2A5E", margin: 0 }}>
              4. Five-Year Operational Financial Trajectory
            </h3>
            <div style={{ display: "flex", gap: "12px", fontSize: "10px" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ width: "8px", height: "8px", backgroundColor: "#1E2A5E", borderRadius: "50%" }} /> Revenue
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ width: "8px", height: "8px", backgroundColor: "#7A1F2B", borderRadius: "50%" }} /> Expenses
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ width: "8px", height: "8px", backgroundColor: "#2E7D4F", borderRadius: "50%" }} /> Net Profit
              </span>
            </div>
          </div>

          {/* Clean Static SVG Multi-Bar / Trend Chart (Prints 100% reliably) */}
          <div style={{ height: "140px", width: "100%", position: "relative" }}>
            <svg viewBox="0 0 600 130" style={{ width: "100%", height: "100%" }}>
              {/* Grid Lines */}
              <line x1="40" y1="20" x2="580" y2="20" stroke="#E3D9C6" strokeWidth="0.75" strokeDasharray="3 3" />
              <line x1="40" y1="55" x2="580" y2="55" stroke="#E3D9C6" strokeWidth="0.75" strokeDasharray="3 3" />
              <line x1="40" y1="90" x2="580" y2="90" stroke="#E3D9C6" strokeWidth="0.75" strokeDasharray="3 3" />
              <line x1="40" y1="110" x2="580" y2="110" stroke="#1F1A17" strokeWidth="1" />

              {projectionYears.map((item, i) => {
                const groupX = 80 + i * 105;
                const maxVal = projectionYears[4].revenue * 1.1;
                
                const hRev = (item.revenue / maxVal) * 85;
                const hExp = (item.expenses / maxVal) * 85;
                const hProf = (item.netProfit / maxVal) * 85;

                return (
                  <g key={i}>
                    {/* Revenue Bar */}
                    <rect
                      x={groupX - 24}
                      y={110 - hRev}
                      width="14"
                      height={hRev}
                      fill="#1E2A5E"
                      rx="2"
                    />
                    {/* Expenses Bar */}
                    <rect
                      x={groupX - 7}
                      y={110 - hExp}
                      width="14"
                      height={hExp}
                      fill="#7A1F2B"
                      rx="2"
                    />
                    {/* Profit Bar */}
                    <rect
                      x={groupX + 10}
                      y={110 - hProf}
                      width="14"
                      height={hProf}
                      fill="#2E7D4F"
                      rx="2"
                    />

                    {/* Year Label */}
                    <text
                      x={groupX}
                      y="124"
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="600"
                      fill="#6B6258"
                    >
                      {item.year}
                    </text>

                    {/* Profit Tag */}
                    <text
                      x={groupX + 17}
                      y={106 - hProf}
                      textAnchor="middle"
                      fontSize="7.5"
                      fontWeight="700"
                      fill="#2E7D4F"
                    >
                      {Math.round(item.netProfit / 1000)}k
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* =========================================================================
            SECTION 5: IMPLEMENTATION ROADMAP
           ========================================================================= */}
        {report.roadmap && report.roadmap.length > 0 && (
          <div
            style={{
              marginBottom: "20px",
              pageBreakInside: "avoid",
              breakInside: "avoid",
            }}
          >
            <h3 style={{ fontSize: "12px", fontWeight: "800", textTransform: "uppercase", color: "#1E2A5E", margin: "0 0 10px 0" }}>
              5. Strategic Implementation Milestones
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {report.roadmap.map((step, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "10px",
                    padding: "8px 12px",
                    backgroundColor: "#FBF7EF",
                    borderRadius: "6px",
                    borderLeft: "3px solid #D9A21B",
                    fontSize: "11px",
                  }}
                >
                  <span
                    style={{
                      width: "18px",
                      height: "18px",
                      borderRadius: "50%",
                      backgroundColor: "#7A1F2B",
                      color: "#FFFFFF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "9px",
                      fontWeight: "800",
                      shrink: 0,
                      marginTop: "1px",
                    }}
                  >
                    {idx + 1}
                  </span>
                  <span style={{ color: "#1F1A17", lineHeight: "1.4" }}>{step}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            SECTION 6: STRENGTHS, RISKS & STATUTORY LICENSES
           ========================================================================= */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "14px",
            marginBottom: "20px",
            pageBreakInside: "avoid",
            breakInside: "avoid",
          }}
        >
          {/* Key Advantages */}
          <div
            style={{
              padding: "12px",
              backgroundColor: "#FFFFFF",
              borderRadius: "6px",
              border: "1px solid #E3D9C6",
            }}
          >
            <h4 style={{ fontSize: "11px", fontWeight: "800", textTransform: "uppercase", color: "#2E7D4F", margin: "0 0 6px 0" }}>
              ✓ Key Enterprise Advantages
            </h4>
            <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "10.5px", color: "#1F1A17", lineHeight: "1.5" }}>
              {(report.strengths || [
                "Strong local procurement proximity for agricultural raw materials",
                "Favorable demand across retail organic and consumer hubs",
                "Manageable power, utility, and labor operating overheads",
              ]).map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>

          {/* Risks & Mitigation */}
          <div
            style={{
              padding: "12px",
              backgroundColor: "#FFFFFF",
              borderRadius: "6px",
              border: "1px solid #E3D9C6",
            }}
          >
            <h4 style={{ fontSize: "11px", fontWeight: "800", textTransform: "uppercase", color: "#B3261E", margin: "0 0 6px 0" }}>
              ⚠️ Risk Mitigation & Compliance
            </h4>
            <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "10.5px", color: "#1F1A17", lineHeight: "1.5" }}>
              {(report.risks || [
                "Seasonal fluctuations in harvest price; maintain 2 months inventory reserve",
                "Moisture & humidity protection required for raw harvest storage",
              ]).map((r, i) => (
                <li key={i}>{r}</li>
              ))}
              {(report.licenses || ["Udyam MSME Registration", "FSSAI Basic Food License"]).map((lic, i) => (
                <li key={`lic-${i}`} style={{ color: "#1E2A5E", fontWeight: "600" }}>Mandatory: {lic}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* =========================================================================
            DOCUMENT FOOTER
           ========================================================================= */}
        <div
          style={{
            borderTop: "2px solid #E3D9C6",
            paddingTop: "12px",
            marginTop: "16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "9px",
            color: "#6B6258",
            pageBreakInside: "avoid",
            breakInside: "avoid",
          }}
        >
          <div>
            <strong>Disclaimer:</strong> Student project. Estimates only, not an official government document.
          </div>
          <div>
            Data Sources: MSME Tamil Nadu, DIC Guidelines, Geoapify & OSM Contributors
          </div>
          <div style={{ fontWeight: "700", color: "#1E2A5E" }}>
            Page 1 of 1
          </div>
        </div>
      </div>
    </div>
  );
});

ReportDocument.displayName = "ReportDocument";
export default ReportDocument;
