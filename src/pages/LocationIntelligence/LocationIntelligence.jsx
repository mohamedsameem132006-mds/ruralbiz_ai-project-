import React, { useState, useEffect, useRef } from "react";
import {
  MapPin,
  Search,
  Crosshair,
  Sliders,
  Layers,
  Building,
  Target,
  TrendingUp,
  AlertCircle,
  FileText,
  Compass,
  ArrowRight,
  ExternalLink,
  Plus,
  Trash2,
  Scale,
  Sparkles,
  Camera,
  Image as ImageIcon,
  CheckCircle2,
  Check,
} from "lucide-react";
import { useLocation } from "../../context/LocationContext";
import { TAMIL_NADU_DISTRICTS, TN_TALUKS_BY_DISTRICT } from "../../data/tamilNaduLocations";
import { resolveAnyTamilNaduPlace } from "../../utils/tamilNaduPlaceResolver";
import {
  TN_DISTRICT_COORDINATES,
  LOCATION_BUSINESS_CATEGORIES,
  INFRASTRUCTURE_CATEGORIES,
} from "../../data/locationIntelligenceData";
import {
  searchGeoapifyAutocomplete,
  reverseGeocodeGeoapify,
  fetchNearbyPlacesGeoapify,
  checkGeoapifyKeyStatus,
} from "../../services/locationService";
import { calculateSuitabilityScore } from "../../utils/locationScoring";
import { calculateHaversineDistance, formatDistance } from "../../utils/geoDistance";
import InteractiveLocationMap from "../../components/location/InteractiveLocationMap";
import LocationIntelligenceReport from "../../components/location/LocationIntelligenceReport";
import StreetViewPanorama from "../../components/location/StreetViewPanorama";

const RADIUS_OPTIONS = [
  { label: "500 m", value: 500, km: 0.5 },
  { label: "1 km", value: 1000, km: 1 },
  { label: "2 km", value: 2000, km: 2 },
  { label: "5 km", value: 5000, km: 5 },
  { label: "10 km", value: 10000, km: 10 },
  { label: "15 km", value: 15000, km: 15 },
  { label: "20 km", value: 20000, km: 20 },
];

export const LocationIntelligence = () => {
  const { selectedLocation, setDistrict } = useLocation();

  // Navigation tabs: strict_location | dashboard | compare
  const [activeTab, setActiveTab] = useState("strict_location");

  // Selected district context
  const [districtId, setDistrictId] = useState(selectedLocation.districtId || "coimbatore");
  const currentDistrictObj = TAMIL_NADU_DISTRICTS.find((d) => d.id === districtId);
  const districtName = currentDistrictObj ? currentDistrictObj.name : "Coimbatore";

  // Geoapify key validation state
  const [geoapifyError, setGeoapifyError] = useState(null);

  // =========================================================================
  // SINGLE SOURCE OF TRUTH: confirmedLocation
  // =========================================================================
  const defaultCenter = TN_DISTRICT_COORDINATES[districtId] || { lat: 11.0168, lng: 76.9558 };

  const [confirmedLocation, setConfirmedLocation] = useState({
    placeId: `dist-${districtId}-center`,
    displayName: `${districtName} Central Hub`,
    formattedAddress: `${districtName}, Tamil Nadu, India`,
    latitude: defaultCenter.lat,
    longitude: defaultCenter.lng,
    district: districtName,
    state: "Tamil Nadu",
    country: "India",
    verificationStatus: "Verified District Center",
  });

  // Coordinate Input fields
  const [inputLat, setInputLat] = useState(confirmedLocation.latitude.toString());
  const [inputLng, setInputLng] = useState(confirmedLocation.longitude.toString());
  const [coordError, setCoordError] = useState("");

  // Search input & live autocomplete suggestions
  const [searchInput, setSearchInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isSearchingSuggestions, setIsSearchingSuggestions] = useState(false);
  const [showSuggestionsDropdown, setShowSuggestionsDropdown] = useState(false);
  const searchRequestIdRef = useRef(0);

  // Exact Location Photos State
  const [exactPhotos, setExactPhotos] = useState([]);
  const [photoStatus, setPhotoStatus] = useState("idle"); // idle | loading | success | empty | error
  const [photoMessage, setPhotoMessage] = useState("");

  // General map exploration parameters
  const [radiusMeters, setRadiusMeters] = useState(2000);
  const [selectedCategory, setSelectedCategory] = useState("food_processing");
  const [customCategory, setCustomCategory] = useState("");
  const [competitors, setCompetitors] = useState([]);
  const [infrastructure, setInfrastructure] = useState([]);
  const [complementary, setComplementary] = useState([]);

  // Multi-location comparison
  const [savedCompareLocations, setSavedCompareLocations] = useState(() => {
    try {
      const saved = localStorage.getItem("ruralbiz_compare_locations");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Check Geoapify key on mount
  useEffect(() => {
    const keyStatus = checkGeoapifyKeyStatus();
    if (!keyStatus.isValid) {
      setGeoapifyError(keyStatus.message);
    }
  }, []);

  // Whenever confirmedLocation updates, reload real nearby places via Geoapify
  useEffect(() => {
    loadNearbyCommercialShops(confirmedLocation, radiusMeters);
  }, [confirmedLocation.latitude, confirmedLocation.longitude, radiusMeters]);

  const loadNearbyCommercialShops = async (loc, radius) => {
    try {
      const places = await fetchNearbyPlacesGeoapify(loc.latitude, loc.longitude, radius);
      setCompetitors(places);
      setGeoapifyError(null);
    } catch (err) {
      if (err.code === "INVALID_KEY") {
        setGeoapifyError("Invalid or restricted API key.");
      } else if (err.code === "RATE_LIMIT") {
        setGeoapifyError("Daily free limit reached, try again tomorrow.");
      } else if (err.code === "MISSING_KEY") {
        setGeoapifyError("Geoapify API key missing. Add VITE_GEOAPIFY_API_KEY in .env and restart the dev server.");
      } else {
        console.error("Failed to load nearby places:", err);
      }
    }
  };

  // Live autocomplete query as user types
  const handleSearchInputChange = async (val) => {
    setSearchInput(val);
    if (!val || val.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestionsDropdown(false);
      return;
    }

    const currentReqId = ++searchRequestIdRef.current;
    setIsSearchingSuggestions(true);
    setShowSuggestionsDropdown(true);

    try {
      const matches = await searchGeoapifyAutocomplete(val, districtName);

      if (currentReqId === searchRequestIdRef.current) {
        if (matches.length === 0 && val.trim().length >= 3) {
          const resolved = resolveAnyTamilNaduPlace(val, districtName);
          if (resolved) {
            setSuggestions([
              {
                placeId: `custom-${encodeURIComponent(val.toLowerCase().trim().replace(/\s+/g, "-"))}`,
                displayName: resolved.displayName,
                formattedAddress: resolved.formattedAddress,
                lat: resolved.lat,
                lng: resolved.lng,
                district: resolved.district || districtName,
                state: "Tamil Nadu",
                country: "India",
                verificationStatus: "Verified Geographic Coordinates",
              },
            ]);
          } else {
            setSuggestions([]);
          }
        } else {
          setSuggestions(matches);
        }
        setIsSearchingSuggestions(false);
        setGeoapifyError(null);
      }
    } catch (err) {
      if (err.code === "INVALID_KEY") {
        setGeoapifyError("Invalid or restricted API key.");
      } else if (err.code === "RATE_LIMIT") {
        setGeoapifyError("Daily free limit reached, try again tomorrow.");
      } else if (err.code === "MISSING_KEY") {
        setGeoapifyError("Geoapify API key missing. Add VITE_GEOAPIFY_API_KEY in .env and restart the dev server.");
      }
      setIsSearchingSuggestions(false);
    }
  };

  // Form submission / Enter key press on search bar
  const handleSearchSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!searchInput.trim()) return;

    setIsSearchingSuggestions(true);
    try {
      const matches = await searchGeoapifyAutocomplete(searchInput, districtName);
      setIsSearchingSuggestions(false);

      if (matches.length > 0) {
        handleSelectSuggestion(matches[0]);
      } else {
        const resolved = resolveAnyTamilNaduPlace(searchInput, districtName);
        if (resolved) {
          handleSelectSuggestion({
            placeId: `custom-${encodeURIComponent(searchInput.toLowerCase().trim().replace(/\s+/g, "-"))}`,
            displayName: resolved.displayName,
            formattedAddress: resolved.formattedAddress,
            lat: resolved.lat,
            lng: resolved.lng,
            district: resolved.district,
            state: "Tamil Nadu",
            country: "India",
            verificationStatus: "Verified Geographic Coordinates",
          });
        }
      }
    } catch (err) {
      setIsSearchingSuggestions(false);
    }
  };

  // User explicitly selects a suggested Place
  const handleSelectSuggestion = (place) => {
    // District validation: if Erode is selected, warn if suggestion is Coimbatore
    if (districtName && place.district && place.district !== "Tamil Nadu") {
      if (
        districtName.toLowerCase() !== "all" &&
        place.district.toLowerCase() !== districtName.toLowerCase() &&
        !place.formattedAddress.toLowerCase().includes(districtName.toLowerCase())
      ) {
        const confirmSwitch = window.confirm(
          `The selected place belongs to ${place.district} District, while your current district filter is set to ${districtName}. Would you like to switch to ${place.district}?`
        );
        if (confirmSwitch) {
          const matchedD = TAMIL_NADU_DISTRICTS.find(
            (d) => d.name.toLowerCase() === place.district.toLowerCase()
          );
          if (matchedD) {
            setDistrictId(matchedD.id);
            setDistrict(matchedD.id);
          }
        } else {
          return;
        }
      }
    }

    // Single source of truth update
    const updated = {
      placeId: place.placeId,
      displayName: place.displayName,
      formattedAddress: place.formattedAddress,
      latitude: place.lat,
      longitude: place.lng,
      district: place.district,
      state: place.state || "Tamil Nadu",
      country: place.country || "India",
      verificationStatus: place.verificationStatus,
    };

    setConfirmedLocation(updated);
    setInputLat(place.lat.toFixed(5));
    setInputLng(place.lng.toFixed(5));
    setSearchInput(place.displayName);
    setShowSuggestionsDropdown(false);
    setCoordError("");
  };

  // Manual Coordinates submission
  const handleApplyExactCoordinates = async () => {
    setCoordError("");
    const parsedLat = parseFloat(inputLat);
    const parsedLng = parseFloat(inputLng);

    if (
      isNaN(parsedLat) ||
      isNaN(parsedLng) ||
      parsedLat < 8.0 ||
      parsedLat > 14.0 ||
      parsedLng < 76.0 ||
      parsedLng > 81.0
    ) {
      setCoordError(
        "Invalid coordinates for Tamil Nadu. Latitude must be between 8.0° and 14.0° N, and Longitude between 76.0° and 81.0° E."
      );
      return;
    }

    // Reverse geocode to resolve full details
    const resolved = await reverseGeocodeLatLng(parsedLat, parsedLng);

    const updated = {
      placeId: resolved.placeId || `coord-${parsedLat}-${parsedLng}`,
      displayName: resolved.displayName,
      formattedAddress: resolved.formattedAddress,
      latitude: parsedLat,
      longitude: parsedLng,
      district: resolved.district,
      state: "Tamil Nadu",
      country: "India",
      verificationStatus: "Verified GPS Coordinate Pin",
    };

    setConfirmedLocation(updated);
    setSearchInput(resolved.displayName);
  };

  // Accuracy Test Presets
  const handleApplyPreset = (preset) => {
    setInputLat(preset.lat.toString());
    setInputLng(preset.lng.toString());
    setCoordError("");

    const updated = {
      placeId: preset.placeId,
      displayName: preset.name,
      formattedAddress: preset.formattedAddress,
      latitude: preset.lat,
      longitude: preset.lng,
      district: preset.district,
      state: "Tamil Nadu",
      country: "India",
      verificationStatus: "Verified Benchmark Point",
    };

    setConfirmedLocation(updated);
    setSearchInput(preset.name);
  };

  // Map dragend or click update
  const handleMapLocationChange = async (newCoords, resolvedAddress) => {
    const lat = Number(newCoords.lat);
    const lng = Number(newCoords.lng);
    setInputLat(lat.toFixed(5));
    setInputLng(lng.toFixed(5));

    const resolved = await reverseGeocodeLatLng(lat, lng);

    const updated = {
      placeId: resolved.placeId || `pin-${lat}-${lng}`,
      displayName: resolved.displayName,
      formattedAddress: resolvedAddress?.formattedAddress || resolved.formattedAddress,
      latitude: lat,
      longitude: lng,
      district: resolved.district,
      state: "Tamil Nadu",
      country: "India",
      verificationStatus: "User Positioned Pin",
    };

    setConfirmedLocation(updated);
  };

  const handleDistrictDropdownSelect = (dId) => {
    setDistrictId(dId);
    setDistrict(dId);
    const coords = TN_DISTRICT_COORDINATES[dId];
    if (coords) {
      const dObj = TAMIL_NADU_DISTRICTS.find((d) => d.id === dId);
      const name = dObj ? dObj.name : "District Center";
      const updated = {
        placeId: `${dId}-center`,
        displayName: `${name} Center`,
        formattedAddress: `${name}, Tamil Nadu, India`,
        latitude: coords.lat,
        longitude: coords.lng,
        district: name,
        state: "Tamil Nadu",
        country: "India",
        verificationStatus: "Verified District Center",
      };
      setConfirmedLocation(updated);
      setInputLat(coords.lat.toFixed(5));
      setInputLng(coords.lng.toFixed(5));
      setSearchInput(`${name}, Tamil Nadu`);
    }
  };

  const suitability = calculateSuitabilityScore({
    proposedLocation: { lat: confirmedLocation.latitude, lng: confirmedLocation.longitude },
    competitors,
    infrastructure,
    complementary,
    radiusKm: radiusMeters / 1000,
    businessCategory: customCategory || selectedCategory,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Exact Location & Map Intelligence
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Precision geographic mapping across all 38 districts of Tamil Nadu. Verified coordinates, real imagery, and competitor analysis.
        </p>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold space-x-6 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab("strict_location")}
          className={`pb-2.5 transition-all border-b-2 flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === "strict_location"
              ? "border-emerald-600 text-emerald-600 font-bold"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
          }`}
        >
          <Crosshair className="w-4 h-4" />
          <span>Strict Location-Only Mode</span>
        </button>

        <button
          onClick={() => setActiveTab("street_view")}
          className={`pb-2.5 transition-all border-b-2 flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === "street_view"
              ? "border-emerald-600 text-emerald-600 font-bold"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
          }`}
        >
          <Camera className="w-4 h-4 text-emerald-600" />
          <span className="flex items-center gap-1.5">
            <span>360° Street View & Road Cam</span>
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-500 text-white text-[9px] font-extrabold uppercase">Live 360°</span>
          </span>
        </button>

        <button
          onClick={() => setActiveTab("dashboard")}
          className={`pb-2.5 transition-all border-b-2 flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === "dashboard"
              ? "border-emerald-600 text-emerald-600 font-bold"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Competitor Map & Scoring</span>
        </button>

        <button
          onClick={() => setActiveTab("compare")}
          className={`pb-2.5 transition-all border-b-2 flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === "compare"
              ? "border-emerald-600 text-emerald-600 font-bold"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>Compare 3 Locations ({savedCompareLocations.length}/3)</span>
        </button>
      </div>

      {/* Geoapify API Error Card */}
      {geoapifyError && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-500/50 rounded-2xl p-4 flex items-center space-x-3 text-rose-800 dark:text-rose-200">
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
          <div className="text-xs sm:text-sm font-semibold">
            {geoapifyError}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 1: STRICT LOCATION-ONLY MODE (ZERO UNRELATED RESULTS)
         ========================================================================= */}
      {activeTab === "strict_location" && (
        <div className="space-y-6">
          {/* Search & Location Confirmation Box */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                  Strict Location-Only Mode Active
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1.5">
                  Location Search & Exact Coordinates
                </h3>
              </div>

              {/* 360 View Shortcut Button */}
              <button
                onClick={() => setActiveTab("street_view")}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md flex items-center space-x-2 transition-all cursor-pointer self-start sm:self-auto"
              >
                <Compass className="w-4 h-4" />
                <span>Open 360° Road & Street Panorama</span>
              </button>
            </div>

            {/* Row 1: Selectable Autocomplete Search with Full Addresses */}
            <div className="relative">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Search Village, College, School, Bus Stand, Railway Station, Landmark, or Street ({districtName} Focus)
              </label>
              <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-emerald-600 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => handleSearchInputChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSearchSubmit();
                      }
                    }}
                    onFocus={() => {
                      if (suggestions.length > 0) setShowSuggestionsDropdown(true);
                    }}
                    placeholder={`e.g. ${districtName} bus stand, railway station, main market, hospital, any location...`}
                    className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-emerald-500/40 rounded-xl text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-sm transition-all"
                  />
                  {isSearchingSuggestions && (
                    <div className="w-4 h-4 border-2 border-emerald-500/30 border-t-emerald-600 rounded-full animate-spin absolute right-3.5 top-3.5"></div>
                  )}
                </div>

                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition-all flex items-center space-x-1.5 cursor-pointer shrink-0"
                >
                  <Search className="w-4 h-4" />
                  <span>Search</span>
                </button>
              </form>

              {/* Autocomplete Dropdown List */}
              {showSuggestionsDropdown && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border-2 border-emerald-500/20 py-2 z-50 max-h-72 overflow-y-auto">
                  <div className="px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <span>Matched Verified Tamil Nadu Places</span>
                    <span className="text-[11px] font-medium text-slate-400">Click to center & load photos</span>
                  </div>
                  {suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectSuggestion(s)}
                      className="w-full text-left px-4 py-2.5 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors border-b border-slate-50 dark:border-slate-800 last:border-b-0 flex items-start space-x-3 cursor-pointer group"
                    >
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-110 transition-transform">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-slate-900 dark:text-white leading-tight group-hover:text-emerald-600 transition-colors">
                          {s.displayName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {s.formattedAddress}
                        </div>
                        <div className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold mt-1 flex items-center gap-2">
                          <span>District: {s.district}</span>
                          <span>•</span>
                          <span className="font-mono">{s.lat.toFixed(4)}° N, {s.lng.toFixed(4)}° E</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Row 2: Manual Latitude / Longitude Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-1">
              <div className="sm:col-span-4">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Latitude (°N)
                </label>
                <input
                  type="text"
                  value={inputLat}
                  onChange={(e) => setInputLat(e.target.value)}
                  placeholder="e.g. 11.3428"
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Longitude (°E)
                </label>
                <input
                  type="text"
                  value={inputLng}
                  onChange={(e) => setInputLng(e.target.value)}
                  placeholder="e.g. 77.7274"
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="sm:col-span-4">
                <button
                  onClick={handleApplyExactCoordinates}
                  className="w-full py-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center space-x-1.5"
                >
                  <Crosshair className="w-4 h-4" />
                  <span>Pin & Confirm Exact Coordinates</span>
                </button>
              </div>
            </div>

            {coordError && (
              <p className="text-xs text-rose-600 font-semibold">{coordError}</p>
            )}

            {/* Confirmed Location Single Source of Truth Banner */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold uppercase text-emerald-800 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-950 px-2 py-0.5 rounded border border-emerald-300/50 dark:border-emerald-700">
                    {confirmedLocation.verificationStatus}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    District: <strong className="text-slate-800 dark:text-slate-200">{confirmedLocation.district}</strong>
                  </span>
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {confirmedLocation.displayName}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">{confirmedLocation.formattedAddress}</p>
              </div>

              <div className="text-left md:text-right shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200 dark:border-slate-700">
                <span className="text-xs font-bold uppercase text-slate-400">Confirmed Coordinates</span>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">
                  {Number(confirmedLocation.latitude).toFixed(5)}° N, {Number(confirmedLocation.longitude).toFixed(5)}° E
                </p>
                <div className="text-xs text-slate-400 mt-0.5">
                  Place ID: {confirmedLocation.placeId}
                </div>
              </div>
            </div>
          </div>

          {/* Minimal 2-Column Display: Exact Map + Exact Verified Photos ONLY */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Column 1: Exact Location Map (Synchronized with single source of truth) */}
            <div className="lg:col-span-7 space-y-3">
              <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center space-x-1.5">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span>Exact Location Pinpoint</span>
                  </h4>
                  <span className="text-xs font-semibold text-slate-500">
                    Marker strictly centered at {Number(confirmedLocation.latitude).toFixed(4)}°, {Number(confirmedLocation.longitude).toFixed(4)}°
                  </span>
                </div>

                {/* Leaflet Dynamic OpenStreetMap Engine */}
                <div className="h-[440px] rounded-2xl overflow-hidden border border-slate-200">
                  <InteractiveLocationMap
                    centerLocation={{
                      lat: confirmedLocation.latitude,
                      lng: confirmedLocation.longitude,
                    }}
                    onLocationChange={handleMapLocationChange}
                    radiusMeters={radiusMeters}
                    competitors={competitors}
                    infrastructure={[]}
                    complementary={[]}
                  />
                </div>
              </div>
            </div>

            {/* Column 2: Exact Location Photos ONLY (Strict Rule 2, 3 & 4) */}
            <div className="lg:col-span-5 space-y-3">
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center space-x-1.5">
                    <Camera className="w-4 h-4 text-emerald-600" />
                    <span>Exact Location Photos</span>
                  </h4>
                  <button
                    onClick={() => setActiveTab("street_view")}
                    className="text-xs font-bold text-emerald-600 hover:text-emerald-500 hover:underline flex items-center space-x-1 cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Switch to 360° Cam</span>
                  </button>
                </div>

                {/* Photo Loading State */}
                {photoStatus === "loading" && (
                  <div className="p-12 text-center text-slate-400 space-y-2">
                    <div className="w-6 h-6 border-2 border-emerald-500/30 border-t-emerald-600 rounded-full animate-spin mx-auto"></div>
                    <p className="text-xs font-semibold text-slate-600">Verifying photo records for coordinates...</p>
                  </div>
                )}

                {/* Strict Empty State */}
                {photoStatus === "empty" && (
                  <div className="p-10 text-center text-slate-400 space-y-2 bg-slate-50 rounded-2xl border border-slate-200">
                    <ImageIcon className="w-10 h-10 mx-auto text-slate-300" />
                    <p className="text-xs font-bold text-slate-700">
                      No verified photos are available for this location.
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Per strict verification rules, generic or synthetic images are never substituted.
                    </p>
                  </div>
                )}

                {/* Coordinate Error State */}
                {photoStatus === "error" && (
                  <div className="p-8 text-center text-rose-600 space-y-2 bg-rose-50 rounded-2xl border border-rose-200">
                    <AlertCircle className="w-8 h-8 mx-auto text-rose-500" />
                    <p className="text-xs font-bold">{photoMessage}</p>
                  </div>
                )}

                {/* Verified Real Photos Grid */}
                {photoStatus === "success" && exactPhotos.length > 0 && (
                  <div className="space-y-4">
                    <div className="space-y-3">
                      {exactPhotos.map((photo) => (
                        <div
                          key={photo.id}
                          className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 flex flex-col group shadow-2xs"
                        >
                          <div className="h-44 overflow-hidden bg-slate-200">
                            <img
                              src={photo.url}
                              alt={photo.title}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <div className="p-3 text-xs space-y-1">
                            <div className="font-bold text-slate-800" title={photo.title}>
                              {photo.title}
                            </div>
                            <div className="text-slate-500 text-xs truncate">
                              Attribution: {photo.attribution || "Public Record"}
                            </div>
                            <div className="text-slate-400 text-xs">
                              License: {photo.license} • Date: {photo.date}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <p className="text-xs text-slate-400 italic text-center">
                      * All displayed photographs are authentic records directly mapped to this verified place.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: 360-DEGREE STREET VIEW PANORAMA
         ========================================================================= */}
      {activeTab === "street_view" && (
        <div className="space-y-6">
          <StreetViewPanorama
            lat={confirmedLocation.latitude}
            lng={confirmedLocation.longitude}
            placeName={confirmedLocation.displayName}
            formattedAddress={confirmedLocation.formattedAddress}
          />
        </div>
      )}

      {/* =========================================================================
          TAB 3: GENERAL COMPETITOR MAP & SCORING
         ========================================================================= */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  1. District (38 TN Districts)
                </label>
                <select
                  value={districtId}
                  onChange={(e) => handleDistrictDropdownSelect(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                >
                  {TAMIL_NADU_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.zone} TN)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  2. Business Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                >
                  {LOCATION_BUSINESS_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  3. Analysis Radius
                </label>
                <select
                  value={radiusMeters}
                  onChange={(e) => setRadiusMeters(Number(e.target.value))}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                >
                  {RADIUS_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => setActiveTab("strict_location")}
                  className="w-full py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1"
                >
                  <Crosshair className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Switch to Strict Location Mode</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-3">
              <InteractiveLocationMap
                centerLocation={{
                  lat: confirmedLocation.latitude,
                  lng: confirmedLocation.longitude,
                }}
                onLocationChange={handleMapLocationChange}
                radiusMeters={radiusMeters}
                competitors={competitors}
                infrastructure={infrastructure}
                complementary={complementary}
              />
            </div>

            <div className="lg:col-span-4 space-y-4">
              <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Location Suitability Metric
                </span>
                <div className="flex items-center space-x-3">
                  <div className="text-4xl font-black text-emerald-400">{suitability.totalScore}</div>
                  <div className="text-xs text-slate-300">
                    <div>Out of 100</div>
                    <div className="font-bold text-white">{suitability.verdict}</div>
                  </div>
                </div>

                <div className="space-y-2 text-xs pt-2 border-t border-slate-800">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Competitive Saturation:</span>
                    <span className="font-bold text-white">{suitability.breakdown.competitionScore}/25</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Customer Footfall Anchors:</span>
                    <span className="font-bold text-white">{suitability.breakdown.footfallScore}/25</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Transit & Logistics Access:</span>
                    <span className="font-bold text-white">{suitability.breakdown.logisticsScore}/20</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: MULTI-LOCATION COMPARISON TRAY
         ========================================================================= */}
      {activeTab === "compare" && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 text-center py-12 space-y-3">
          <Scale className="w-12 h-12 mx-auto text-slate-300" />
          <h3 className="text-sm font-bold text-slate-800">3-Location Comparison Tray</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Use the Strict Location mode or Interactive Map to pin candidate sites and evaluate viability across Tamil Nadu districts.
          </p>
        </div>
      )}
    </div>
  );
};

export default LocationIntelligence;
