import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  Download,
  Trash2,
  Search,
  Filter,
  Eye,
  Calendar,
  Building,
  CheckCircle2,
  Printer,
  X,
  ExternalLink,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  RotateCcw,
  PlusCircle,
  Share2,
  Copy,
  Check,
} from "lucide-react";
import { Link } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import useAuth from "../../hooks/useAuth";
import { TAMIL_NADU_DISTRICTS } from "../../data/tamilNaduLocations";
import ErrorBoundary from "../../components/common/ErrorBoundary";
import ReportDocument from "../../components/reports/ReportDocument";
import { formatINR } from "../../utils/finance";

const STORAGE_KEY = "ruralbiz_saved_reports";

export const INITIAL_DEFAULT_REPORTS = [
  {
    id: "REP-TN-2026-001",
    title: "Organic Moringa Leaf Powder & Packaging DPR",
    district: "Coimbatore",
    taluk: "Pollachi",
    locationType: "Rural / Panchayat",
    promoterCategory: "General / BC",
    date: "Nov 06, 2026",
    capital: 50000,
    totalCost: 50000,
    loanRequired: 0,
    subsidyAmount: 0,
    viability: "89% (High)",
    subsidy: "PMFME / MUDRA Shishu",
    category: "Food Processing",
    tierLabel: "Micro Investment (Under ₹1.5L)",
    breakEven: "6 - 8 Months",
    strengths: [
      "No bank debt burden needed; 100% executable with own capital (₹50,000)",
      "High local demand in Coimbatore organic and herbal retail shops",
      "Low power consumption using 1 HP micro-pulverizer",
    ],
    risks: ["Monsoon moisture protection required for dried leaves"],
    licenses: ["FSSAI Basic Registration (₹100)", "Udyam MSME Registration (Free)"],
    roadmap: [
      "Week 1: Register Udyam MSME and apply for FSSAI Basic online",
      "Week 2: Procure 1 HP pulverizer and impulse sealer from local dealer",
      "Week 3: Tie up with 5 nearby drumstick farmers for steady leaf supply",
      "Week 4: Trial batch packaging and supply to 10 herbal stores",
    ],
  },
  {
    id: "REP-TN-2026-002",
    title: "Cold-Pressed Wooden Cold Oil Ghani (Marachekku) Feasibility",
    district: "Thanjavur",
    taluk: "Kumbakonam",
    locationType: "Rural",
    promoterCategory: "Special Category (Women / MBC)",
    date: "Nov 05, 2026",
    capital: 38000,
    totalCost: 380000,
    loanRequired: 247000,
    subsidyAmount: 95000,
    viability: "86% (High)",
    subsidy: "UYEGP (25% Subsidy = ₹95,000)",
    category: "Agro-Processing",
    tierLabel: "Medium Investment (₹2L–₹5L)",
    breakEven: "12 - 14 Months",
    strengths: [
      "Delta agricultural belt provides uninterrupted local groundnut and sesame supplies",
      "25% capital subsidy under Tamil Nadu UYEGP significantly cuts debt load",
      "Premium customer pricing for traditional virgin cold-pressed edible oil",
    ],
    risks: ["Oilseed seasonal harvest price fluctuations"],
    licenses: ["FSSAI State License", "TNPCB Green Category Consent", "Udyam Registration"],
    roadmap: [
      "Week 1-2: Submit UYEGP application at DIC with machinery quotation",
      "Week 3-4: Complete DTFC interview and secure bank term loan sanction",
      "Week 5-6: Install 2 HP Vaagai wood chekku and stainless steel filter press",
      "Week 7: Launch retail packaging and byproduct cattle-cake sales",
    ],
  },
  {
    id: "REP-TN-2026-003",
    title: "Integrated Turmeric Value-Addition & Curcumin Extraction DPR",
    district: "Salem",
    taluk: "Sankari",
    locationType: "Semi-Urban / Rural",
    promoterCategory: "SC / ST / Women (Special)",
    date: "Nov 04, 2026",
    capital: 145000,
    totalCost: 1450000,
    loanRequired: 797500,
    subsidyAmount: 507500,
    viability: "91% (Very High)",
    subsidy: "PMEGP Rural (35% Subsidy = ₹5,07,500)",
    category: "Spice & Processing",
    tierLabel: "Growth Investment (₹5L–₹25L)",
    breakEven: "14 - 18 Months",
    strengths: [
      "Salem-Erode spice auction market connectivity provides raw turmeric at wholesale rates",
      "35% margin money subsidy under PMEGP Rural cuts debt service dramatically",
      "High-value curcumin extraction brings strong export and pharmaceutical margins",
    ],
    risks: ["Technical calibration needed for steam boiler extraction"],
    licenses: ["Pollution Control Orange Consent", "FSSAI Manufacturing License", "Factory License"],
    roadmap: [
      "Week 1-3: PMEGP portal application and KVIC online nodal bank forwarding",
      "Week 4-6: Bank sanction letter and loan margin money deposit into escrow",
      "Week 7-10: Plant fabrication, rotary pulverizer and steam distillation unit setup",
      "Week 11-12: Commercial batch testing, FSSAI lab certificate and distribution kickoff",
    ],
  },
];

const ReportsContent = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [activeReportModal, setActiveReportModal] = useState(null);
  const [districtFilter, setDistrictFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [reportLanguage, setReportLanguage] = useState("en");
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const reportDocRef = useRef(null);

  // Load reports from storage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setReports(Array.isArray(parsed) ? parsed : INITIAL_DEFAULT_REPORTS);
      } else {
        setReports(INITIAL_DEFAULT_REPORTS);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DEFAULT_REPORTS));
      }
    } catch {
      setReports(INITIAL_DEFAULT_REPORTS);
    }
  }, []);

  const saveReportsToStorage = (updated) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error("Storage error:", err);
    }
  };

  const handleDelete = (id) => {
    const updated = reports.filter((r) => r.id !== id);
    setReports(updated);
    saveReportsToStorage(updated);
    if (activeReportModal?.id === id) setActiveReportModal(null);
    setDeleteConfirmId(null);
  };

  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to delete all saved reports?")) {
      setReports([]);
      saveReportsToStorage([]);
    }
  };

  const handleLoadSamples = () => {
    setReports(INITIAL_DEFAULT_REPORTS);
    saveReportsToStorage(INITIAL_DEFAULT_REPORTS);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = async () => {
    if (!reportDocRef.current || !activeReportModal) return;
    setIsExportingPDF(true);

    try {
      const element = reportDocRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#FFFFFF",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const cleanTitle = (activeReportModal.title || "Report")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-")
        .substring(0, 30);
      const today = new Date().toISOString().split("T")[0];
      pdf.save(`RuralBiz-Report-${cleanTitle}-${today}.pdf`);
    } catch (err) {
      console.error("PDF export error:", err);
      alert("Failed to generate PDF. Using Print Dossier instead.");
      window.print();
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handleCopySummary = () => {
    if (!activeReportModal) return;
    const summary = `${activeReportModal.title}\nDistrict: ${activeReportModal.district}\nProject Cost: ${formatINR(
      activeReportModal.totalCost
    )}\nViability: ${activeReportModal.viability}\nGenerated by RuralBiz AI Platform`;
    navigator.clipboard.writeText(summary);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const filteredReports = (reports || []).filter((r) => {
    if (!r) return false;
    if (districtFilter !== "all") {
      const rDist = (r.district || "").toLowerCase().trim();
      const targetDist = districtFilter.toLowerCase().trim();
      if (rDist !== targetDist && !rDist.includes(targetDist)) return false;
    }
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      const matchTitle = (r.title || "").toLowerCase().includes(q);
      const matchDistrict = (r.district || "").toLowerCase().includes(q);
      const matchScheme = (r.subsidy || "").toLowerCase().includes(q);
      const matchCat = (r.category || "").toLowerCase().includes(q);
      if (!matchTitle && !matchDistrict && !matchScheme && !matchCat) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            Tamil Nadu MSME Repository
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
            Business Viability Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            View, print, and export standardized bankable project reports across all 38 districts of Tamil Nadu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/advisor"
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Generate New Report</span>
          </Link>

          {reports.length > 0 && (
            <button
              onClick={handleClearAll}
              className="inline-flex items-center space-x-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 text-slate-600 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
              <span>Clear All</span>
            </button>
          )}

          {reports.length === 0 && (
            <button
              onClick={handleLoadSamples}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              Load Sample Reports
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search report by business title, sector, or scheme..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="py-2 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="all">All 38 Districts</option>
            {TAMIL_NADU_DISTRICTS.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reports Grid */}
      {filteredReports.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredReports.map((report) => (
            <div
              key={report.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md hover:border-emerald-500/40 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-500/20">
                    {report.category || "Micro-Enterprise"}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400 font-mono">
                    {report.date}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                    {report.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {report.district} District • {report.taluk || "Headquarters"}
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Project Cost</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      {formatINR(report.totalCost || 50000)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Viability Score</span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                      {report.viability || "86% (High)"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => setActiveReportModal(report)}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Dossier</span>
                </button>

                <button
                  onClick={() => setDeleteConfirmId(report.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                  title="Delete Report"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No Reports Found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              No reports match your search query or district filter. Click below to load verified sample reports.
            </p>
          </div>
          <button
            onClick={handleLoadSamples}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer shadow-sm"
          >
            Load Sample Reports
          </button>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-sm w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <h4 className="text-base font-bold text-slate-900 dark:text-white">Confirm Deletion</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Are you sure you want to permanently delete this report? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          ON-SCREEN REPORT VIEWER MODAL (A4 PAPER SHEET + SEPARATE TOOLBAR)
         ========================================================================= */}
      {activeReportModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-start overflow-y-auto p-4 sm:p-6">
          {/* TOOLBAR ABOVE PAPER SHEET (NEVER PRINTS) */}
          <div className="sticky top-0 z-20 w-full max-w-[210mm] bg-slate-900 text-white p-3.5 rounded-2xl shadow-2xl border border-slate-700 mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                A4 Document Dossier
              </span>
              <div className="h-4 w-px bg-slate-700" />
              {/* Language Toggle */}
              <div className="flex bg-slate-800 p-0.5 rounded-lg border border-slate-700 text-xs font-bold">
                <button
                  onClick={() => setReportLanguage("en")}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    reportLanguage === "en" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  English
                </button>
                <button
                  onClick={() => setReportLanguage("ta")}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    reportLanguage === "ta" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  தமிழ்
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer border border-slate-700"
                title="Print Document"
              >
                <Printer className="w-3.5 h-3.5 text-emerald-400" />
                <span>Print</span>
              </button>

              <button
                onClick={handleExportPDF}
                disabled={isExportingPDF}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isExportingPDF ? "Generating PDF..." : "Download PDF"}</span>
              </button>

              <button
                onClick={handleCopySummary}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 cursor-pointer"
                title="Copy Summary"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>

              <div className="h-4 w-px bg-slate-700 mx-1" />

              <button
                onClick={() => setActiveReportModal(null)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-white border border-slate-700 cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Hint for browser print settings */}
          <div className="w-full max-w-[210mm] text-center mb-2 text-[11px] text-slate-400 font-medium">
            💡 <strong>Print Tip:</strong> In the browser print dialog, under <em>More settings</em>, turn off <strong>"Headers and footers"</strong> and enable <strong>"Background graphics"</strong>.
          </div>

          {/* A4 PAPER SHEET CONTAINER (White sheet on neutral background) */}
          <div className="w-full max-w-[210mm] bg-white rounded-xl shadow-2xl overflow-hidden border border-slate-300/80 mb-12">
            <ReportDocument
              ref={reportDocRef}
              report={activeReportModal}
              language={reportLanguage}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export const Reports = () => {
  return (
    <ErrorBoundary>
      <ReportsContent />
    </ErrorBoundary>
  );
};

export default Reports;
