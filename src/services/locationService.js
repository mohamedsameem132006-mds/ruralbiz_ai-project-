/**
 * Geoapify Location Intelligence Service
 * 
 * Handles:
 * - Autocomplete address & place search
 * - Forward & Reverse geocoding
 * - Places API for real nearby commercial / infrastructure establishments
 * - Geoapify Tile Layer URL generator
 * - Strict error handling for 401, 403, 429, and missing key
 */

const GEOAPIFY_API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;

export const checkGeoapifyKeyStatus = () => {
  if (!GEOAPIFY_API_KEY || GEOAPIFY_API_KEY.trim() === "" || GEOAPIFY_API_KEY === "your_key_here") {
    return {
      isValid: false,
      code: "MISSING_KEY",
      message: "Geoapify API key missing. Add VITE_GEOAPIFY_API_KEY in .env and restart the dev server.",
    };
  }
  return { isValid: true, code: "OK", message: "Key configured" };
};

/**
 * Returns Geoapify Raster Tile Layer URL for Leaflet
 */
export const getGeoapifyTileUrl = (style = "osm-bright") => {
  if (!GEOAPIFY_API_KEY) return null;
  return `https://maps.geoapify.com/v1/tile/${style}/{z}/{x}/{y}.png?apiKey=${GEOAPIFY_API_KEY}`;
};

/**
 * Handles HTTP error responses from Geoapify
 */
const handleGeoapifyResponse = async (response) => {
  if (response.status === 401 || response.status === 403) {
    const error = new Error("Invalid or restricted API key.");
    error.status = response.status;
    error.code = "INVALID_KEY";
    throw error;
  }
  if (response.status === 429) {
    const error = new Error("Daily free limit reached, try again tomorrow.");
    error.status = 429;
    error.code = "RATE_LIMIT";
    throw error;
  }
  if (!response.ok) {
    const error = new Error(`Geoapify error (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response.json();
};

/**
 * Search autocomplete for places/addresses in Tamil Nadu, India
 */
export const searchGeoapifyAutocomplete = async (text, district = "") => {
  const status = checkGeoapifyKeyStatus();
  if (!status.isValid) {
    const err = new Error(status.message);
    err.code = status.code;
    throw err;
  }

  if (!text || text.trim().length < 2) return [];

  // Filter within India (countrycode: in) and bias towards Tamil Nadu bbox
  const query = district && district.toLowerCase() !== "all" ? `${text.trim()}, ${district}` : text.trim();
  const url = `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(
    query
  )}&filter=countrycode:in&bias=rect:76.2,8.0,80.4,13.6&format=json&apiKey=${GEOAPIFY_API_KEY}`;

  try {
    const res = await fetch(url);
    const data = await handleGeoapifyResponse(res);

    if (!data.results || !Array.isArray(data.results)) return [];

    return data.results.map((item, idx) => ({
      placeId: item.place_id || `geoapify-${idx}`,
      displayName: item.name || item.formatted.split(",")[0],
      formattedAddress: item.formatted,
      lat: item.lat,
      lng: item.lon,
      district: item.state_district || item.county || item.city || district || "Tamil Nadu",
      state: item.state || "Tamil Nadu",
      country: item.country || "India",
      postcode: item.postcode || "",
      category: item.category || "Place",
    }));
  } catch (error) {
    console.error("Geoapify autocomplete error:", error);
    throw error;
  }
};

/**
 * Reverse geocode coordinates to full address
 */
export const reverseGeocodeGeoapify = async (lat, lon) => {
  const status = checkGeoapifyKeyStatus();
  if (!status.isValid) {
    const err = new Error(status.message);
    err.code = status.code;
    throw err;
  }

  const url = `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&format=json&apiKey=${GEOAPIFY_API_KEY}`;

  try {
    const res = await fetch(url);
    const data = await handleGeoapifyResponse(res);

    if (data.results && data.results.length > 0) {
      const item = data.results[0];
      return {
        placeId: item.place_id,
        displayName: item.name || item.formatted.split(",")[0],
        formattedAddress: item.formatted,
        district: item.state_district || item.county || item.city || "Tamil Nadu",
        state: item.state || "Tamil Nadu",
        country: item.country || "India",
      };
    }
    return null;
  } catch (error) {
    console.error("Geoapify reverse geocoding error:", error);
    throw error;
  }
};

/**
 * Search Real Nearby Places using Geoapify Places API
 * Categories: commercial, catering, service, healthcare, education, bank, industrial
 */
export const fetchNearbyPlacesGeoapify = async (
  lat,
  lon,
  radiusMeters = 3000,
  categories = "commercial,catering,service,commercial.supermarket,commercial.shopping_mall,bank,healthcare"
) => {
  const status = checkGeoapifyKeyStatus();
  if (!status.isValid) {
    const err = new Error(status.message);
    err.code = status.code;
    throw err;
  }

  const url = `https://api.geoapify.com/v2/places?categories=${categories}&filter=circle:${lon},${lat},${radiusMeters}&bias=proximity:${lon},${lat}&limit=25&apiKey=${GEOAPIFY_API_KEY}`;

  try {
    const res = await fetch(url);
    const data = await handleGeoapifyResponse(res);

    if (!data.features || !Array.isArray(data.features)) return [];

    return data.features.map((f, idx) => {
      const props = f.properties;
      const coords = f.geometry?.coordinates || [lon, lat];
      const distKm = props.distance ? Number((props.distance / 1000).toFixed(2)) : 0;

      return {
        id: props.place_id || `place-${idx}`,
        name: props.name || props.formatted?.split(",")[0] || "Local Enterprise",
        category: props.categories?.[0]?.replace(/_/g, " ") || "Commercial",
        allCategories: props.categories || [],
        lat: coords[1],
        lng: coords[0],
        distanceKm: distKm,
        roadDistanceKm: Number((distKm * 1.2).toFixed(2)),
        address: props.formatted || `${distKm} km from location`,
        city: props.city || "",
        street: props.street || "",
      };
    });
  } catch (error) {
    console.error("Geoapify Places API error:", error);
    throw error;
  }
};
