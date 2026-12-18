// src/components/MockMap.jsx
// Temporary map placeholder until Mapbox/Google Maps is set up.
// Replace this entire component with the real map later.
// Everything built on top of this (pins, search, pills) stays the same.
//
// Props:
//   stations   → array of station objects to draw (already filtered by the screen)
//   onPinClick → function(station)

import { formatPrice, getQueueConfig } from "../utils/formatters";

export default function MockMap({ stations, onPinClick }) {
  return (
    <div className="relative w-full h-full bg-[#0d1117] overflow-hidden">

      {/* Fake road lines — purely visual */}
      <svg aria-hidden="true" className="absolute inset-0 w-full h-full opacity-20">
        <line x1="0" y1="40%" x2="100%" y2="45%" stroke="#2a2a2a" strokeWidth="8" />
        <line x1="0" y1="60%" x2="100%" y2="58%" stroke="#2a2a2a" strokeWidth="5" />
        <line x1="30%" y1="0" x2="35%" y2="100%" stroke="#2a2a2a" strokeWidth="6" />
        <line x1="65%" y1="0" x2="60%" y2="100%" stroke="#2a2a2a" strokeWidth="4" />
        <line x1="0" y1="25%" x2="100%" y2="30%" stroke="#222" strokeWidth="3" />
        <line x1="50%" y1="0" x2="45%" y2="100%" stroke="#222" strokeWidth="3" />
      </svg>

      {/* Pins live inside an inset box so they can never slide under the
          floating search bar (top) or the stats bar + nav (bottom), whatever
          the phone's height. Each station's map_position is a % of this box. */}
      <div
        className="absolute inset-x-6"
        style={{
          top: "calc(13rem + env(safe-area-inset-top))",
          bottom: "calc(12rem + env(safe-area-inset-bottom))",
        }}
      >
        {stations.map((station) => {
          const { x, y } = station.map_position ?? { x: 50, y: 50 };
          const queue = getQueueConfig(station.queue_status);

          return (
            <button
              key={station.id}
              onClick={() => onPinClick(station)}
              aria-label={`${station.name}, ${formatPrice(station.pms_price)} per litre, ${queue.label} queue`}
              // min 44px-ish hit area comes from the pill's padding
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <PricePin price={station.pms_price} status={station.queue_status} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// The price label pin shown on the map
function PricePin({ price, status }) {
  const { dot } = getQueueConfig(status);

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex items-center gap-1.5 bg-bg-surface px-3 py-2 rounded-full border border-border shadow-lg">
        {/* Status dot */}
        <span className={`w-2 h-2 rounded-full ${dot} ${status === "EMPTY" ? "animate-pulse" : ""}`} />
        {/* Price label */}
        <span className="text-xs font-bold text-text-primary">
          {formatPrice(price)}
        </span>
      </div>
      {/* Pin pointer triangle */}
      <div
        className="w-0 h-0"
        style={{
          borderLeft: "5px solid transparent",
          borderRight: "5px solid transparent",
          borderTop: "6px solid #2E2E2E",
        }}
      />
    </div>
  );
}
