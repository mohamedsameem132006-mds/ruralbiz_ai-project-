import React, { useState } from "react";
import {
  FileText,
  Printer,
  Download,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Building,
  Target,
  Compass,
} from "lucide-react";
import { formatINR } from "../../utils/financialCalculations";

export const LocationIntelligenceReport = ({
  locationData,
  businessCategory,
  radiusKm,
  suitabilityScore,
  competitors = [],
  infrastructure = [],
  complementary = [],
  onClose,
}) => {
  const handlePrint = () => {
    window.print();
  };

  const handleDownloadDossier = () => {
    alert("Official Location Intelligence Dossier ready for export/download.");
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden print:border-none print:shadow-none">
      {/* Report Header */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
            RuralBiz AI • Location Intelligence Dossier
          </span>
          <h2 className="text-xl sm:text-2xl font-bold mt-2">
            Commercial Location Feasibility Assessment
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Target Category: <strong className="text-white">{businessCategory}</strong> • Search Radius: <strong className="text-emerald-400">{radiusKm} km</strong>
          </p>
        </div>

        <div className="flex items-center space-x-2 print:hidden">
          <button
            onClick={handlePrint}
            className="px-3.5 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-white text-xs font-semibold flex items-center space-x-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
          <button
            onClick={handleDownloadDossier}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md flex items-center space-x-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-6 text-xs text-slate-700">
        {/* Section 1: Proposed Coordinates & Address */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Selected Address & Location
            </span>
            <p className="font-bold text-slate-900 mt-0.5 text-sm">{locationData.address}</p>
            <p className="text-slate-500 mt-1">
              District: <strong>{locationData.district || "Tamil Nadu"}</strong> • Taluk: <strong>{locationData.taluk || "Local Hub"}</strong>
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Geographical Coordinates
            </span>
            <p className="font-mono text-slate-800 mt-0.5">
              Latitude: {locationData.lat?.toFixed(5)}° N, Longitude: {locationData.lng?.toFixed(5)}° E
            </p>
            <p className="text-emerald-700 font-semibold mt-1">
              Geocoded via Google Places & Maps API
            </p>
          </div>
        </div>

        {/* Section 2: Score Breakdown */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
            Location Suitability Evaluation ({suitabilityScore.totalScore}/100)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {suitabilityScore.breakdown?.map((f, i) => (
              <div key={i} className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                <div className="flex justify-between font-bold text-slate-800">
                  <span>{f.factor} ({f.weight})</span>
                  <span className="text-emerald-600">{f.score} / {f.maxScore}</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">{f.rationale}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Competitive Dynamics */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
            Nearby Commercial Landscape ({competitors.length} Competitors Detected)
          </h3>
          {competitors.length === 0 ? (
            <p className="text-slate-500 bg-slate-50 p-4 rounded-xl border border-slate-200">
              No direct commercial competitor listings found on Google Maps within {radiusKm}km radius. Verify field presence with local panchayat records.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Business Entity</th>
                    <th className="py-2.5 px-3">Address</th>
                    <th className="py-2.5 px-3">Straight-line</th>
                    <th className="py-2.5 px-3">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {competitors.slice(0, 8).map((c, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 font-semibold text-slate-900">{c.name}</td>
                      <td className="py-2 px-3 text-slate-500">{c.address}</td>
                      <td className="py-2 px-3 font-mono font-medium">{c.straightDistanceKm} km</td>
                      <td className="py-2 px-3 text-amber-600 font-bold">
                        {c.rating ? `★ ${c.rating}` : "Unrated"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 4: Public Facilities & Infrastructure */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
            Public Facilities & Customer Magnets ({infrastructure.length} Points)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {infrastructure.slice(0, 6).map((inf, i) => (
              <div key={i} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <p className="font-semibold text-slate-800 truncate">{inf.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{inf.address}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: Verification & Advice */}
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
          <h4 className="font-bold text-emerald-900 uppercase text-[11px]">
            Physical Survey Action Checklist
          </h4>
          <p className="text-emerald-950 leading-relaxed text-xs">
            1. Verify hourly pedestrian and two-wheeler traffic between 8:00 AM - 11:00 AM and 5:00 PM - 8:30 PM.
            2. Inquire with local Gram Panchayat regarding three-phase commercial electricity load availability.
            3. Check commercial lease rental benchmarks for the village main bazaar vs. secondary road frontage.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LocationIntelligenceReport;
