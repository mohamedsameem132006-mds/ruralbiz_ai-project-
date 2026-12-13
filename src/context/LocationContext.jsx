import React, { createContext, useContext, useState, useEffect } from "react";
import { TAMIL_NADU_DISTRICTS, TN_TALUKS_BY_DISTRICT, DISTRICT_SPECIALIZATIONS } from "../data/tamilNaduLocations";

const LocationContext = createContext(null);
const STORAGE_KEY = "ruralbiz_selected_location";

export const LocationProvider = ({ children }) => {
  // Default location initialized cleanly without hardcoded personal presets
  const [selectedLocation, setSelectedLocation] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    return {
      state: "Tamil Nadu",
      districtId: "coimbatore",
      districtName: "Coimbatore",
      taluk: "Pollachi",
      village: "Anaimalai",
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedLocation));
    } catch (e) {
      console.error("Failed to save location", e);
    }
  }, [selectedLocation]);

  const setDistrict = (districtId) => {
    const dist = TAMIL_NADU_DISTRICTS.find((d) => d.id === districtId);
    if (!dist) return;
    const taluks = TN_TALUKS_BY_DISTRICT[districtId] || [];
    const defaultTaluk = taluks.length > 0 ? taluks[0] : "";
    setSelectedLocation({
      state: "Tamil Nadu",
      districtId: dist.id,
      districtName: dist.name,
      taluk: defaultTaluk,
      village: "",
    });
  };

  const setTaluk = (talukName) => {
    setSelectedLocation((prev) => ({
      ...prev,
      taluk: talukName,
      village: "",
    }));
  };

  const setVillage = (villageName) => {
    setSelectedLocation((prev) => ({
      ...prev,
      village: villageName,
    }));
  };

  const currentTaluks = TN_TALUKS_BY_DISTRICT[selectedLocation.districtId] || [];
  const currentSpecializations = DISTRICT_SPECIALIZATIONS[selectedLocation.districtId] || [];

  return (
    <LocationContext.Provider
      value={{
        allDistricts: TAMIL_NADU_DISTRICTS,
        selectedLocation,
        currentTaluks,
        currentSpecializations,
        setDistrict,
        setTaluk,
        setVillage,
        setSelectedLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within a LocationProvider");
  }
  return context;
};

export default LocationContext;
