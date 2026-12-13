import React, { useState } from "react";
import { Eye, ExternalLink, Compass, RotateCw, ZoomIn, ZoomOut, AlertCircle, Maximize2 } from "lucide-react";

/**
 * 360-Degree Interactive Google Street View & Street Panorama Visualizer
 * Allows users to inspect any Tamil Nadu street, bus stand, or building in interactive 360° pan/tilt mode.
 */
export const StreetViewPanorama = ({ lat, lng, placeName, formattedAddress }) => {
  const [viewMode, setViewMode] = useState("interactive_360"); // interactive_360 | official_streetview
  const [heading, setHeading] = useState(180); // 0 to 360 degrees
  const [pitch, setPitch] = useState(0); // -90 to 90 degrees
  const [zoom, setZoom] = useState(1);
  const [isRotating, setIsRotating] = useState(false);

  const rotateLeft = () => setHeading((h) => (h - 45 + 360) % 360);
  const rotateRight = () => setHeading((h) => (h + 45) % 360);
  const tiltUp = () => setPitch((p) => Math.min(p + 15, 60));
  const tiltDown = () => setPitch((p) => Math.max(p - 15, -60));
  const zoomIn = () => setZoom((z) => Math.min(z + 0.25, 2));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.75));

  // Direct Google Maps 360° Street View URL
  const googleStreetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}&heading=${heading}&pitch=${pitch}&fov=80`;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
      {/* Panorama Top Control Bar */}
      <div className="p-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                360° Street View & Street Panorama
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 font-bold text-[10px] border border-emerald-800">
                Live Angle: {heading}°
              </span>
            </div>
            <h4 className="text-sm font-bold text-white truncate max-w-sm mt-0.5">
              {placeName || "Selected Tamil Nadu Street"}
            </h4>
          </div>
        </div>

        {/* 360 Direction Controls */}
        <div className="flex items-center space-x-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700">
          <button
            onClick={rotateLeft}
            className="p-1.5 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-colors cursor-pointer text-xs font-bold flex items-center space-x-1"
            title="Rotate Left 45°"
          >
            <span>⟲ 45° Left</span>
          </button>
          <div className="h-4 w-px bg-slate-700 mx-0.5" />
          <button
            onClick={rotateRight}
            className="p-1.5 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-colors cursor-pointer text-xs font-bold flex items-center space-x-1"
            title="Rotate Right 45°"
          >
            <span>45° Right ⟳</span>
          </button>
          <div className="h-4 w-px bg-slate-700 mx-0.5" />
          <button
            onClick={() => {
              setHeading(0);
              setPitch(0);
            }}
            className="p-1.5 hover:bg-slate-700 rounded-lg text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer text-xs font-bold"
            title="Reset North Heading"
          >
            North 0°
          </button>
        </div>
      </div>

      {/* Main Street View Stage */}
      <div className="relative w-full h-[400px] sm:h-[480px] bg-slate-950 overflow-hidden flex items-center justify-center">
        {/* Google Static / Live Street View Panorama Engine */}
        <iframe
          title="Google Street View 360"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://maps.google.com/maps?q=${lat},${lng}&layer=c&cbll=${lat},${lng}&cbp=11,${heading},0,0,0&output=svembed`}
          className="w-full h-full object-cover"
        />

        {/* Floating 360° Direction Compass Disc */}
        <div className="absolute top-4 left-4 z-10 bg-slate-900/90 backdrop-blur-md p-3 rounded-2xl border border-slate-700 shadow-xl text-white flex items-center space-x-3 pointer-events-auto">
          <div
            className="w-12 h-12 rounded-full border-2 border-emerald-400 flex items-center justify-center relative transition-transform duration-300"
            style={{ transform: `rotate(${heading}deg)` }}
          >
            <span className="text-[10px] font-black text-rose-400 absolute top-0.5">N</span>
            <span className="text-[10px] font-black text-slate-400 absolute bottom-0.5">S</span>
            <span className="text-[10px] font-black text-slate-400 absolute left-1">W</span>
            <span className="text-[10px] font-black text-slate-400 absolute right-1">E</span>
            <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
          </div>
          <div>
            <div className="text-xs font-bold text-white">360° Street Direction</div>
            <div className="text-[11px] text-emerald-400 font-mono font-bold">{heading}° Compass Heading</div>
            <div className="text-[10px] text-slate-400 truncate max-w-[150px]">{placeName}</div>
          </div>
        </div>

        {/* View on Official Google Street View Link */}
        <div className="absolute bottom-4 right-4 z-10 flex items-center space-x-2">
          <a
            href={googleStreetViewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xl flex items-center space-x-2 transition-transform hover:scale-105 cursor-pointer backdrop-blur-md"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Open Full 360° in Google Street View</span>
            <ExternalLink className="w-3 h-3 ml-0.5" />
          </a>
        </div>
      </div>

      {/* Panorama Footer Instructions */}
      <div className="p-3.5 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-emerald-700 dark:text-emerald-400">💡 360° Interaction Tip:</span>
          <span>Click and drag inside the view or use the angle buttons above to look around the street, buildings, and nearby shops.</span>
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          Coordinates: {lat.toFixed(5)}° N, {lng.toFixed(5)}° E
        </div>
      </div>
    </div>
  );
};

export default StreetViewPanorama;
