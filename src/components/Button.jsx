// Reusable button used across the whole app.
//
// Props:
//   variant  → "primary" | "secondary" | "destructive" | "ghost"
//   size     → "md" (default) | "sm" | "lg"
//   loading  → true/false — shows spinner, disables interaction
//   fullWidth → true/false
//   ...rest  → any other button prop (onClick, disabled, type, aria-label, ...)

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  children,
  disabled,
  type = "button",
  className = "",
  ...rest
}) {
  // Base styles applied to every button regardless of variant
  const base =
    "inline-flex items-center justify-center font-semibold rounded-[var(--radius-pill)] transition-all duration-150 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none";

  const sizes = {
    sm: "h-10 px-4 text-sm",
    md: "h-12 px-6 text-base",
    lg: "h-14 px-8 text-base",
  };

  const variants = {
    primary: "bg-accent text-white shadow-lg shadow-accent/25",
    secondary: "bg-transparent border border-accent text-accent",
    destructive: "bg-status-chaos text-white",
    ghost: "bg-bg-surface-high text-text-primary",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`
        ${base}
        ${sizes[size]}
        ${variants[variant]}
        ${fullWidth ? "w-full" : ""}
        ${className}
      `}
      {...rest}
    >
      {loading ? (
        // Simple CSS spinner (role/label so screen readers announce it)
        <span
          role="status"
          aria-label="Loading"
          className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"
        />
      ) : (
        children
      )}
    </button>
  );
}
