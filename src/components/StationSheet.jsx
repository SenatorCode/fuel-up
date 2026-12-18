// The content rendered inside BottomSheet when a map pin is tapped.
// Props:
//   station   → station object from mock/stations.js
//   onReserve → function — called when "Reserve & Pay Now" is tapped

import { MapPin, Clock, Shield } from "lucide-react";
import Button from "./Button";
import StatusBadge from "./StatusBadge";
import { formatPrice, formatDistance } from "../utils/formatters";
import { formatDistanceToNow } from "date-fns";

// Station feature chips — maps feature keys to display labels
const FEATURE_LABELS = {
  sells_to_kegs: { icon: "🛢", label: "Sells to Kegs" },
  pos_available:  { icon: "💳", label: "POS Available" },
  has_minimart:   { icon: "🏪", label: "Mini-mart" },
  has_restrooms:  { icon: "🚻", label: "Restrooms" },
};

export default function StationSheet({ station, onReserve }) {
  // Format "last updated" as relative time: "12 minutes ago"
  // date-fns formatDistanceToNow takes a Date object
  const lastUpdated = formatDistanceToNow(new Date(station.last_updated_at), {
    addSuffix: true, // adds "ago" at the end
  });

  // Only show features that are true
  const activeFeatures = Object.entries(station.features)
    .filter(([, value]) => value === true)
    .map(([key]) => FEATURE_LABELS[key])
    .filter(Boolean);

  return (
    <div className="px-5 pb-8">

      {/* Station name + navigate icon */}
      <div className="flex items-start justify-between mt-2 mb-1">
        <h2 className="text-xl font-bold text-text-primary flex-1 pr-4">
          {station.name}
        </h2>
        <button aria-label="Get directions" className="text-accent w-11 h-11 -mt-1 -mr-2 flex items-center justify-center shrink-0">
          {/* Navigation arrow icon */}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2L19 21L12 18L5 21L12 2Z" />
          </svg>
        </button>
      </div>

      {/* Address */}
      <p className="text-text-secondary text-sm mb-3">{station.address}</p>

      {/* Distance + hours chips */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <span className="flex items-center gap-1.5 text-xs text-text-secondary bg-bg-surface-high px-3 py-1 rounded-full">
          <MapPin size={12} />
          {formatDistance(station.distance_km)}
        </span>
        <span className="flex items-center gap-1.5 text-xs text-text-secondary bg-bg-surface-high px-3 py-1 rounded-full">
          <Clock size={12} />
          {station.is_open ? "Open" : "Closed"} · {station.hours}
        </span>
      </div>

      {/* Availability + price card */}
      <div className="bg-bg-surface-high rounded-2xl p-4 mb-5">
        {/* Current availability row */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
            Current Availability
          </span>
          <StatusBadge status={station.queue_status} showEstimate />
        </div>

        {/* Fuel type label */}
        <p className="text-sm text-text-secondary mb-1">
          Standard PMS (Petrol)
        </p>

        {/* Price — large tabular font */}
        <p className="text-4xl font-bold text-text-primary" style={{ fontVariantNumeric: "tabular-nums" }}>
          {formatPrice(station.pms_price)}
          <span className="text-base font-normal text-text-secondary ml-1">
            /Litre
          </span>
        </p>
      </div>

      {/* Station features grid */}
      {activeFeatures.length > 0 && (
        <div className="mb-5">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Station Features
          </p>
          <div className="grid grid-cols-2 gap-2">
            {activeFeatures.map((feature) => (
              <div
                key={feature.label}
                className="flex items-center gap-2 bg-bg-surface-high rounded-xl px-3 py-2.5"
              >
                <span aria-hidden="true">{feature.icon}</span>
                <span className="text-sm text-text-primary">{feature.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Verified price card */}
      <div className="flex items-start gap-3 bg-bg-surface-high rounded-2xl p-4 mb-2">
        <div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
          <Shield size={16} className="text-accent" />
        </div>
        <div>
          <p className="text-sm font-semibold text-accent">Verified Price</p>
          <p className="text-xs text-text-secondary mt-0.5">
            Last updated {lastUpdated} by {station.community_reports} community members.
          </p>
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-[11px] text-text-secondary text-center mb-6">
        * Fuel availability and prices are crowdsourced and may vary. Please verify on arrival.
      </p>

      {/* CTAs */}
      <div className="flex items-center gap-3">
        {/* History/clock button */}
        <button aria-label="Price history" className="w-12 h-12 rounded-2xl bg-bg-surface-high border border-border flex items-center justify-center shrink-0">
          <Clock size={18} className="text-text-secondary" />
        </button>

        {/* Reserve button */}
        <Button fullWidth size="lg" onClick={onReserve}>
          Reserve & Pay Now
        </Button>
      </div>

    </div>
  );
}