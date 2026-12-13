import React from "react";
import { MapPin, ChevronDown } from "lucide-react";
import { useLocation } from "../../context/LocationContext";

export const LocationSelector = ({ compact = false, showVillage = true }) => {
  const {
    allDistricts,
    selectedLocation,
    currentTaluks,
    setDistrict,
    setTaluk,
    setVillage,
  } = useLocation();

  if (compact) {
    return (
      <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-xs text-emerald-300">
        <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span className="font-semibold text-white">
          {selectedLocation.districtName}
        </span>
        {selectedLocation.taluk && (
          <span className="text-emerald-400">({selectedLocation.taluk})</span>
        )}
      </div>
    );
  }

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 text-white space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Tamil Nadu Statewide Location Selector
            </h4>
            <p className="text-[11px] text-slate-400">
              Cascading administrative hierarchy: State &gt; District &gt; Taluk &gt; Village
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-800 text-emerald-400 border border-emerald-500/20 self-start sm:self-auto">
          Active: {selectedLocation.districtName} • {selectedLocation.taluk || "All Taluks"}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* District Selector */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
            District (All 38 Districts)
          </label>
          <div className="relative">
            <select
              value={selectedLocation.districtId}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full py-2 pl-3 pr-8 bg-slate-800/90 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer appearance-none"
            >
              {allDistricts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.zone} TN)
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>
        </div>

        {/* Taluk Selector */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
            Taluk / Administrative Block
          </label>
          <div className="relative">
            <select
              value={selectedLocation.taluk}
              onChange={(e) => setTaluk(e.target.value)}
              className="w-full py-2 pl-3 pr-8 bg-slate-800/90 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer appearance-none"
            >
              {currentTaluks.map((t) => (
                <option key={t} value={t}>
                  {t} Taluk
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>
        </div>

        {/* Village / Gram Panchayat */}
        {showVillage && (
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Village / Gram Panchayat
            </label>
            <input
              type="text"
              value={selectedLocation.village}
              onChange={(e) => setVillage(e.target.value)}
              placeholder="e.g. Local Panchayat / Ward"
              className="w-full py-2 px-3 bg-slate-800/90 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationSelector;
