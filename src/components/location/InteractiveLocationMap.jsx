import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Layers,
  ZoomIn,
  ZoomOut,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { getGeoapifyTileUrl } from "../../services/locationService";
import { reverseGeocodeLatLng } from "../../services/googleMapsService";

/**
 * Leaflet map supporting Geoapify tiles with fallback to standard OSM / Satellite
 */
export const InteractiveLocationMap = ({
  centerLocation, // { lat, lng }
  onLocationChange,
  radiusMeters = 2000,
  competitors = [],
  infrastructure = [],
  complementary = [],
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const centerMarkerRef = useRef(null);
  const circleRef = useRef(null);
  const layerGroupRef = useRef(null);

  const [mapType, setMapType] = useState("geoapify_streets"); // geoapify_streets | satellite | osm
  const [mapLoaded, setMapLoaded] = useState(false);
  const tileLayerRef = useRef(null);

  const targetLat = centerLocation && !isNaN(centerLocation.lat) ? Number(centerLocation.lat) : 11.0168;
  const targetLng = centerLocation && !isNaN(centerLocation.lng) ? Number(centerLocation.lng) : 76.9558;

  const getTileUrl = (type) => {
    switch (type) {
      case "satellite":
        return "https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}";
      case "osm":
        return "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
      case "geoapify_streets":
      default: {
        const geoapifyUrl = getGeoapifyTileUrl("osm-bright");
        return geoapifyUrl || "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
      }
    }
  };

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    try {
      const map = L.map(mapContainerRef.current, {
        center: [targetLat, targetLng],
        zoom: 15,
        zoomControl: false,
        attributionControl: false,
      });

      const initialUrl = getTileUrl("geoapify_streets");
      const tiles = L.tileLayer(initialUrl, {
        maxZoom: 20,
        subdomains: ["a", "b", "c"],
      });
      tiles.addTo(map);
      tileLayerRef.current = tiles;

      // Custom Green Pin for Business Location
      const greenIcon = L.divIcon({
        className: "custom-pin",
        html: `
          <div style="background-color: #059669; width: 30px; height: 30px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 2.5px solid white; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
            <div style="width: 10px; height: 10px; background: white; border-radius: 50%;"></div>
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 30],
      });

      const marker = L.marker([targetLat, targetLng], {
        icon: greenIcon,
        draggable: true,
      }).addTo(map);

      marker.bindPopup(`
        <div style="font-family: system-ui; font-size: 12px; color: #0f172a; padding: 2px;">
          <strong style="color: #059669;">Confirmed Location Site</strong>
          <p style="margin: 4px 0 0 0; color: #64748b;">${targetLat.toFixed(5)}° N, ${targetLng.toFixed(5)}° E</p>
        </div>
      `);

      centerMarkerRef.current = marker;

      // Radius circle
      const circle = L.circle([targetLat, targetLng], {
        radius: radiusMeters,
        color: "#059669",
        fillColor: "#10b981",
        fillOpacity: 0.15,
        weight: 1.5,
      }).addTo(map);
      circleRef.current = circle;

      // Layer group for nearby markers
      const layerGroup = L.layerGroup().addTo(map);
      layerGroupRef.current = layerGroup;

      // Drag end listener
      marker.on("dragend", async () => {
        const pos = marker.getLatLng();
        circle.setLatLng(pos);
        map.panTo(pos);
        if (onLocationChange) onLocationChange(pos);
      });

      // Click map to move pin
      map.on("click", async (e) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        circle.setLatLng([lat, lng]);
        map.panTo([lat, lng]);
        if (onLocationChange) onLocationChange({ lat, lng });
      });

      setTimeout(() => {
        map.invalidateSize();
      }, 200);

      mapInstanceRef.current = map;
      setMapLoaded(true);
    } catch (err) {
      console.error("Leaflet initialization error:", err);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update center & radius immediately when centerLocation changes
  useEffect(() => {
    if (!mapInstanceRef.current || !centerMarkerRef.current || !circleRef.current) return;
    const newPos = [targetLat, targetLng];
    centerMarkerRef.current.setLatLng(newPos);
    circleRef.current.setLatLng(newPos);
    circleRef.current.setRadius(radiusMeters);
    mapInstanceRef.current.panTo(newPos, { animate: true, duration: 0.5 });
  }, [targetLat, targetLng, radiusMeters]);

  // Handle Layer Switch
  const handleMapTypeChange = (type) => {
    setMapType(type);
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    mapInstanceRef.current.removeLayer(tileLayerRef.current);
    const newUrl = getTileUrl(type);
    const newTiles = L.tileLayer(newUrl, {
      maxZoom: 20,
      subdomains: type === "satellite" ? ["mt0", "mt1", "mt2", "mt3"] : ["a", "b", "c"],
    });
    newTiles.addTo(mapInstanceRef.current);
    tileLayerRef.current = newTiles;
  };

  // Render competitor & infrastructure pins
  useEffect(() => {
    if (!layerGroupRef.current) return;
    layerGroupRef.current.clearLayers();

    // Red pins for nearby shops / competitors
    (competitors || []).forEach((c, idx) => {
      if (!c.lat || !c.lng) return;
      const redIcon = L.divIcon({
        className: "competitor-pin",
        html: `
          <div style="background-color: #ef4444; width: 22px; height: 22px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 10px; font-weight: bold;">
            ${idx + 1}
          </div>
        `,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      const m = L.marker([c.lat, c.lng], { icon: redIcon });
      m.bindPopup(`
        <div style="font-family: system-ui; font-size: 12px; color: #0f172a; min-width: 170px; line-height: 1.4;">
          <strong style="color: #ef4444; font-size: 11px; text-transform: uppercase;">Nearby Commercial Place</strong>
          <p style="font-weight: 700; margin: 3px 0 2px 0;">${c.name}</p>
          <p style="color: #64748b; font-size: 11px; margin: 0;">${c.category || "Commercial"}</p>
          <p style="color: #059669; font-size: 11px; font-weight: 600; margin-top: 4px;">
            📍 ${c.distanceKm || c.roadDistanceKm || 0} km from location
          </p>
          ${c.address ? `<p style="color: #94a3b8; font-size: 10px; margin-top: 2px;">${c.address}</p>` : ""}
        </div>
      `);
      m.addTo(layerGroupRef.current);
    });
  }, [competitors]);

  return (
    <div className="relative w-full h-[450px] sm:h-[520px] rounded-2xl overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Map Controls */}
      <div className="absolute top-4 right-4 z-10 flex flex-col space-y-2">
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-xl p-1 shadow-lg border border-slate-200 dark:border-slate-800 flex flex-col space-y-1">
          <button
            onClick={() => handleMapTypeChange("geoapify_streets")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mapType === "geoapify_streets"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            Geoapify Vector
          </button>
          <button
            onClick={() => handleMapTypeChange("satellite")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mapType === "satellite"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            Satellite
          </button>
          <button
            onClick={() => handleMapTypeChange("osm")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mapType === "osm"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            OSM Streets
          </button>
        </div>

        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-xl p-1 shadow-lg border border-slate-200 dark:border-slate-800 flex flex-col space-y-1">
          <button
            onClick={() => mapInstanceRef.current?.zoomIn()}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => mapInstanceRef.current?.zoomOut()}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Floating GPS coordinates tag */}
      <div className="absolute bottom-4 left-4 z-10 bg-slate-900/85 backdrop-blur-md px-3.5 py-2 rounded-xl text-xs font-mono text-white shadow-lg border border-slate-700/60 flex items-center space-x-2">
        <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span>
          {targetLat.toFixed(5)}° N, {targetLng.toFixed(5)}° E
        </span>
      </div>
    </div>
  );
};

export default InteractiveLocationMap;

