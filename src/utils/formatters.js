// Display helpers shared across screens.

// Formats a number as Nigerian Naira.
// formatPrice(850)     → "₦850"
// formatPrice(17340)   → "₦17,340"
// formatPrice(2845.5)  → "₦2,845.50"   (whole numbers hide the decimals)
export function formatPrice(amount) {
  const value = Number(amount);
  const decimals = Number.isInteger(value) ? 0 : 2;
  return `₦${value.toLocaleString("en-NG", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

// formatDistance(2.5) → "2.5km away"
export function formatDistance(km) {
  return `${km}km away`;
}

// Turns a number of seconds into HH:MM:SS for the ticket countdown.
// formatCountdown(3725) → "01:02:05"
export function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

// Maps queue_status string to a display label and colour token
// Used by StatusBadge and MapPin
export function getQueueConfig(status) {
  switch (status) {
    case "EMPTY":
      return {
        label: "Flowing",
        color: "text-status-available",
        bg: "bg-status-available/10",
        dot: "bg-status-available",
      };
    case "MEDIUM":
      return {
        label: "Medium",
        color: "text-status-warning",
        bg: "bg-status-warning/10",
        dot: "bg-status-warning",
      };
    case "CHAOS":
      return {
        label: "Chaos",
        color: "text-status-chaos",
        bg: "bg-status-chaos/10",
        dot: "bg-status-chaos",
      };
    default:
      return {
        label: "Unknown",
        color: "text-text-secondary",
        bg: "bg-bg-surface-high",
        dot: "bg-text-secondary",
      };
  }
}
