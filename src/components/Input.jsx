import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// Labelled text input with optional leading icon and password show/hide toggle.
//
// Props:
//   label, id, error, icon → the obvious
//   ...rest → anything else goes to the <input> (name, value, onChange,
//             placeholder, autoComplete, inputMode, ...)
//
// NOTE: text-base (16px) is deliberate. iOS Safari zooms the whole page when
// you focus an input smaller than 16px, which feels broken on a phone.

export default function Input({
  label,
  id,
  type = "text",
  icon: Icon,
  error,
  className = "",
  ...rest
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label
        htmlFor={id}
        className="text-xs font-semibold tracking-widest text-accent uppercase"
      >
        {label}
      </label>

      <div className="relative flex items-center">
        {Icon && (
          <Icon
            size={18}
            className="absolute left-4 text-text-secondary pointer-events-none"
          />
        )}

        <input
          id={id}
          type={inputType}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className={`
            w-full h-14 rounded-(--radius-input)
            bg-bg-surface-high text-text-primary placeholder:text-text-secondary
            border border-border text-base
            transition-all duration-200
            focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20
            ${Icon ? "pl-11 pr-4" : "px-4"}
            ${isPassword ? "pr-14" : ""}
            ${error ? "border-status-chaos focus:border-status-chaos focus:ring-status-chaos/20" : ""}
          `}
          {...rest}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            // 44px tap target (Apple/Google minimum) instead of a tiny 18px icon
            className="absolute right-1 w-11 h-11 flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>

      {error && (
        <span id={errorId} role="alert" className="text-xs text-status-chaos">
          {error}
        </span>
      )}
    </div>
  );
}
