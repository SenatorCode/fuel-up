// Coloured pill showing station queue status.
// Used in Station Details and on map pins.
//
// Props:
//   status → "EMPTY" | "MEDIUM" | "CHAOS"
//   showEstimate → true/false — shows "Est. 5min wait" text (design screen 3)

import { getQueueConfig } from "../utils/formatters";

export default function StatusBadge({ status, showEstimate = false }) {
  const config = getQueueConfig(status);
  const estimates = {
    EMPTY: "Est. 5min wait",
    MEDIUM: "Est. 20min wait",
    CHAOS: "Est. 45min+ wait",
  };

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold
        ${config.color} ${config.bg}
      `}
    >
      {/* Coloured dot */}
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
      {showEstimate && ` — ${estimates[status]}`}
    </span>
  );
}