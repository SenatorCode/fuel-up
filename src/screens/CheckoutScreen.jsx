// src/screens/CheckoutScreen.jsx
// Screen 4 — Reserve & Pay.
//
// WHAT THIS SCREEN DOES:
//   1. Shows the selected station summary at the top
//   2. Lets user pick how many litres they want (stepper + quick-select pills)
//   3. Calculates total live as they change quantity (useMemo)
//   4. "Pays" through api.createReservation() (mock now, Interswitch later)
//   5. On success → saves the ticket in the store and opens /ticket/:id
//
// DATA FLOW:
//   Reads station from router state: navigate("/checkout", { state: { station } })
//   Writes the ticket to the store,  then: navigate(`/ticket/${ticket.id}`)

import { useState, useMemo } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { ChevronLeft, Shield, Minus, Plus, Info } from "lucide-react";
import Button from "../components/Button";
import useAppStore from "../store/useAppStore";
import { createReservation } from "../api";
import { formatPrice } from "../utils/formatters";
import { calculateOrder } from "../utils/order";
import { MIN_LITRES, MAX_LITRES, RESERVATION_MINUTES } from "../config";

// Quick-select litre options shown as pills below the stepper
const QUICK_SELECT = [10, 20, 40];
const FULL_TANK_LITRES = 60;

export default function CheckoutScreen() {
  const navigate = useNavigate();
  const addTicket = useAppStore((s) => s.addTicket);

  // Read the station that was passed from MapScreen via router state
  const location = useLocation();
  const station = location.state?.station;

  const [litres, setLitres] = useState(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // useMemo recalculates ONLY when litres or the price changes
  const orderSummary = useMemo(
    () => calculateOrder(station?.pms_price ?? 0, litres),
    [litres, station?.pms_price]
  );

  // Stepper handlers — clamp between MIN_LITRES and MAX_LITRES
  const increment = () => setLitres((prev) => Math.min(prev + 1, MAX_LITRES));
  const decrement = () => setLitres((prev) => Math.max(prev - 1, MIN_LITRES));

  async function handlePayment() {
    setError("");
    setLoading(true);

    try {
      const { ticket, points_earned } = await createReservation({
        stationId: station.id,
        litres,
      });
      addTicket(ticket, points_earned);
      // replace: pressing Back from the ticket shouldn't return to a paid checkout
      navigate(`/ticket/${ticket.id}`, { replace: true });
    } catch (err) {
      setError(err.message || "Payment failed. You have not been charged.");
      setLoading(false);
    }
  }

  // No station (e.g. someone typed /checkout in the URL bar) → back to the map.
  // <Navigate> is the correct way to redirect while rendering; calling
  // navigate() directly during render is a side effect React warns against.
  if (!station) return <Navigate to="/map" replace />;

  return (
    <div className="min-h-dvh flex flex-col">

      {/* ── HEADER ── */}
      <div className="flex items-center justify-between px-4 pt-safe pb-4">
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="w-11 h-11 -ml-2 flex items-center justify-center"
        >
          <ChevronLeft size={24} className="text-text-primary" />
        </button>

        <h1 className="text-lg font-bold text-text-primary">Reserve Fuel</h1>

        {/* Secure checkout badge — top right */}
        <div className="flex items-center gap-1">
          <Shield size={14} className="text-accent" />
          <span className="text-xs text-accent font-medium">Secure</span>
        </div>
      </div>

      {/* Content. pb-nav leaves room for the fixed BottomNav + phone home bar */}
      <div className="flex-1 px-4 pb-nav">

        {/* ── STATION SUMMARY CHIP ── */}
        <div className="flex items-center gap-3 bg-bg-surface rounded-2xl p-4 mb-6">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="#0066FF">
              <path d="M20 3H8C6.9 3 6 3.9 6 5v9H4v2h2v2c0 1.1.9 2 2 2h1v2h2v-2h6v2h2v-2h1c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 14H8V5h12v12zm-6-9h-2V6h-2v2H8v2h2v2h2v-2h2V8zm4 4h-2v2h2v-2z"/>
            </svg>
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-text-primary truncate">
              {station.name}
            </p>
            <p className="text-xs text-text-secondary truncate">
              {station.address} • {formatPrice(station.pms_price)}/Litre
            </p>
          </div>
        </div>

        {/* ── QUANTITY SECTION ── */}
        <p className="text-xs font-semibold text-text-secondary uppercase tracking-widest mb-4 text-center">
          Enter Quantity (Litres)
        </p>

        {/* Stepper — minus, number, plus */}
        <div className="flex items-center justify-center gap-6 mb-4">
          <button
            onClick={decrement}
            disabled={litres <= MIN_LITRES}
            aria-label="Decrease litres"
            className="w-14 h-14 rounded-full bg-bg-surface-high border border-border flex items-center justify-center disabled:opacity-40 active:scale-95 transition-transform"
          >
            <Minus size={20} className="text-text-primary" />
          </button>

          {/* aria-live: screen readers announce the new amount as it changes */}
          <div className="flex flex-col items-center min-w-20" aria-live="polite">
            <span
              className="text-6xl font-bold text-text-primary leading-none"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {litres}
            </span>
            <span className="text-xs font-semibold text-accent tracking-widest mt-1">
              LITRES
            </span>
          </div>

          <button
            onClick={increment}
            disabled={litres >= MAX_LITRES}
            aria-label="Increase litres"
            className="w-14 h-14 rounded-full bg-accent flex items-center justify-center disabled:opacity-40 active:scale-95 transition-transform"
          >
            <Plus size={20} className="text-white" />
          </button>
        </div>

        {/* Quick-select pills. flex-wrap so they never overflow on 320px phones */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
          {[...QUICK_SELECT.map((n) => ({ litres: n, label: `${n}L` })),
            { litres: FULL_TANK_LITRES, label: "Full Tank" }].map((option) => (
            <button
              key={option.label}
              onClick={() => setLitres(option.litres)}
              aria-pressed={litres === option.litres}
              className={`
                h-10 px-5 rounded-full text-sm font-medium border transition-all duration-200
                ${litres === option.litres
                  ? "bg-accent text-white border-accent"
                  : "bg-transparent text-text-secondary border-border"
                }
              `}
            >
              {option.label}
            </button>
          ))}
        </div>

        {/* ── ORDER SUMMARY CARD ── */}
        {/* Receipt-style layout: label left, value right */}
        <div className="bg-bg-surface rounded-2xl p-4 mb-6">

          <div className="flex items-center justify-between gap-3 py-2">
            <span className="text-sm text-text-secondary">
              Fuel Cost ({litres}L × {formatPrice(station.pms_price)})
            </span>
            <span
              className="text-sm font-medium text-text-primary shrink-0"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatPrice(orderSummary.fuelCost)}
            </span>
          </div>

          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-text-secondary">Service Fee</span>
            <span
              className="text-sm font-medium text-text-primary"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatPrice(orderSummary.serviceFee)}
            </span>
          </div>

          <div className="h-px bg-border my-2" />

          <div className="flex items-center justify-between py-2">
            <p className="text-xs font-semibold text-accent uppercase tracking-wider">
              Total Amount
            </p>
            <div className="text-right">
              <p
                className="text-2xl font-bold text-text-primary"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {formatPrice(orderSummary.total)}
              </p>
              <p className="text-[10px] text-text-secondary">Includes VAT</p>
            </div>
          </div>
        </div>

        {/* ── PAYMENT BUTTON ── */}
        <Button fullWidth size="lg" loading={loading} onClick={handlePayment}>
          <span className="flex items-center gap-2">
            <Shield size={16} />
            Pay {formatPrice(orderSummary.total)} securely
          </span>
        </Button>

        {error && (
          <p role="alert" className="text-status-chaos text-sm text-center mt-3">
            {error}
          </p>
        )}

        {/* Interswitch + card logos */}
        <div className="flex flex-col items-center gap-2 mt-4">
          <p className="text-[10px] text-text-secondary uppercase tracking-widest">
            Processed via Interswitch
          </p>
          <div className="flex items-center gap-3">
            <div className="bg-bg-surface-high border border-border rounded px-2 py-1">
              <span className="text-xs font-bold text-text-primary">VERVE</span>
            </div>
            <div className="bg-bg-surface-high border border-border rounded px-2 py-1">
              <span className="text-xs font-bold text-blue-400">VISA</span>
            </div>
            <div className="flex items-center gap-1 text-text-secondary">
              <Shield size={12} />
              <span className="text-[10px]">PCI-DSS</span>
            </div>
          </div>
        </div>

        {/* Disclaimer note */}
        <div className="flex items-start gap-2 mt-6 px-2">
          <Info size={14} className="text-text-secondary shrink-0 mt-0.5" />
          <p className="text-xs text-text-secondary leading-relaxed">
            Your reservation is valid for {RESERVATION_MINUTES} minutes at the selected station.
            If the transaction isn't completed, the full amount (minus service fee)
            will be refunded to your wallet.
          </p>
        </div>

      </div>
    </div>
  );
}
