// Screen 1 — Login page.
// What this screen does:
//   1. Shows the FuelUp logo + tagline
//   2. Collects email and password
//   3. On submit, calls api.login() (answered by mock data until a backend exists)
//   4. On success, saves the session in the store and goes to the map

import { useState } from "react";
import { Mail, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";
import Input from "../components/Input";
import useAppStore from "../store/useAppStore";
import { login, isMockApi } from "../api";

export default function AuthScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const setSession = useAppStore((s) => s.setSession);
  const navigate = useNavigate();

  async function handleLogin() {
    if (!email.trim() || !password) {
      setError("Please fill in both fields.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const session = await login({ email: email.trim(), password });
      setSession(session);
      navigate("/map", { replace: true });
    } catch (err) {
      // ApiError messages are written for users, so we can show them directly
      setError(err.message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-between px-6 pt-safe pb-[calc(2.5rem+env(safe-area-inset-bottom))]">

      {/* TOP SECTION — Logo + tagline */}
      <div className="flex-1 flex flex-col items-center justify-center gap-3 w-full py-6">

        {/* Logo icon in rounded square */}
        <div className="relative mb-2">
          {/* Outer glow ring */}
          <div className="absolute inset-0 rounded-full bg-accent/20 blur-xl scale-150" />
          <div className="relative w-20 h-20 rounded-2xl bg-white flex items-center justify-center shadow-lg">
            <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path
                d="M13 2L4.5 13.5H12L11 22L19.5 10.5H12L13 2Z"
                fill="#0066FF"
                stroke="#0066FF"
                strokeWidth="1"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-text-primary text-center">
          Fuel your journey, faster
        </h1>
        <p className="text-text-secondary text-sm text-center">
          Access real-time fuel data across Nigeria.
        </p>

        {/* FORM SECTION */}
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault(); // stops browser page refresh
            handleLogin();
          }}
          className="w-full mt-8 flex flex-col gap-4"
        >
          <Input
            label="Email Address"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={Mail}
            placeholder="e.g. driver@fuelup.ng"
          />
          <Input
            label="Secure Password"
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={Lock}
          />

          <button type="button" className="self-end text-sm text-accent py-1">
            Forgot Password?
          </button>

          {/* role="alert" makes screen readers announce the error when it appears */}
          {error && (
            <p role="alert" className="text-status-chaos text-sm text-center">
              {error}
            </p>
          )}

          <Button fullWidth size="lg" loading={loading} type="submit">
            Login to Map →
          </Button>

          {/* Only shown while the app runs on mock data */}
          {isMockApi && (
            <p className="text-xs text-text-secondary text-center bg-bg-surface border border-border rounded-xl px-3 py-2">
              Demo mode: no backend connected. Use any email and a password of
              6+ characters.
            </p>
          )}

          <p className="text-text-secondary text-sm text-center">
            New to FuelUp?{" "}
            <button type="button" className="text-accent underline font-medium py-1">
              Create Account
            </button>
          </p>
        </form>
      </div>

      {/* BOTTOM SECTION — Badges */}
      <div className="flex flex-col items-center gap-3 w-full">
        <div className="border border-border rounded-full px-4 py-1.5">
          <span className="text-xs font-semibold tracking-widest text-text-secondary uppercase">
            Operational in Nigeria
          </span>
        </div>

        <div className="flex flex-col items-center gap-1">
          <span className="text-xs text-text-secondary uppercase tracking-widest">
            Powered by
          </span>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-white" />
            <span className="text-sm font-semibold text-text-primary">
              interswitch
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}
