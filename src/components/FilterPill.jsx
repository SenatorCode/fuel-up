// src/components/FilterPill.jsx
// Single filter pill for the map screen filter row.
//
// Props:
//   label    → string — the pill text
//   isActive → boolean — selected state (blue bg + glow)
//   onClick  → function

export default function FilterPill({ label, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={isActive}
      className={`
        shrink-0 h-10 px-4 rounded-full text-sm font-medium
        border transition-all duration-200
        ${isActive
          ? "bg-accent text-white border-accent shadow-[0_0_12px_rgba(0,102,255,0.4)]"
          : "bg-bg-surface/95 text-text-secondary border-border"
        }
      `}
    >
      {label}
    </button>
  );
}
