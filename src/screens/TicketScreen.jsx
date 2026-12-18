// src/screens/TicketScreen.jsx
// Screen 5 — Reservation ticket with QR code and countdown.
//
// The ticket id lives in the URL (/ticket/:ticketId) and the ticket itself in
// the persisted store, so refreshing the page or reopening it from History
// shows the same ticket.

import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams, Navigate } from "react-router-dom";
import { Share2, Info, ListChecks, Check } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import Button from "../components/Button";
import useAppStore from "../store/useAppStore";
import { formatPrice, formatCountdown } from "../utils/formatters";

// Under this many seconds left, the timer turns red
const URGENT_SECONDS = 10 * 60;

export default function TicketScreen() {
  const navigate = useNavigate();
  const { ticketId } = useParams();
  const ticket = useAppStore((s) => s.tickets.find((t) => t.id === ticketId));

  // We store "now" and derive the time left from the ticket's expires_at.
  // Counting down with `prev - 1` drifts (browsers throttle timers in
  // background tabs); comparing against the real clock never does.
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);
  const wakeLockRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Keep the screen awake while the QR is showing, so it doesn't lock at the pump.
  // `navigator.wakeLock` doesn't exist everywhere (e.g. plain http on your LAN),
  // so we check before using it.
  useEffect(() => {
    let cancelled = false;
    async function requestWakeLock() {
      try {
        if (!("wakeLock" in navigator)) return;
        const lock = await navigator.wakeLock.request("screen");
        if (cancelled) lock.release();
        else wakeLockRef.current = lock;
      } catch {
        // Not allowed / not supported — the ticket still works, screen may just dim.
      }
    }
    requestWakeLock();

    return () => {
      cancelled = true;
      wakeLockRef.current?.release();
    };
  }, []);

  // Unknown id (old link, cleared storage) → send them to their ticket list
  if (!ticket) return <Navigate to="/history" replace />;

  const expiresAt = new Date(ticket.expires_at).getTime();
  const totalSeconds = Math.max(
    1,
    Math.round((expiresAt - new Date(ticket.created_at).getTime()) / 1000)
  );
  const timeLeft = Math.max(0, Math.floor((expiresAt - now) / 1000));
  const isExpired = timeLeft === 0;
  const isUrgent = timeLeft < URGENT_SECONDS;

  async function handleShare() {
    const shareData = {
      title: "FuelUp Ticket",
      text: `My FuelUp reservation: ${ticket.ticket_ref} at ${ticket.station_name}. ${ticket.volume_litres}L of ${ticket.fuel_type}.`,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareData.text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // User closed the share sheet — nothing to do.
    }
  }

  return (
    <div className="min-h-dvh flex flex-col">

      {/* ── HEADER ── */}
      <div className="flex items-center justify-between px-4 pt-safe pb-4">
        <h1 className="text-lg font-bold text-text-primary">Fuel Ticket</h1>
        <button
          onClick={handleShare}
          aria-label="Share ticket"
          className="w-11 h-11 -mr-2 flex items-center justify-center"
        >
          {copied ? (
            <Check size={20} className="text-status-available" />
          ) : (
            <Share2 size={20} className="text-text-secondary" />
          )}
        </button>
      </div>

      <div className="flex-1 px-4 pb-nav">

        {/* ── SUCCESS HEADER ── */}
        <div className="flex flex-col items-center gap-3 mb-6">
          <div className={`w-16 h-16 rounded-full border-2 flex items-center justify-center ${
            isExpired ? "border-status-chaos" : "border-status-available"
          }`}>
            <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={isExpired ? "#FF3D00" : "#00E676"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              {isExpired ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <polyline points="20 6 9 17 4 12" />
              )}
            </svg>
          </div>

          <h2 className="text-2xl font-bold text-text-primary text-center">
            {isExpired ? "Reservation Expired" : "Reservation Confirmed!"}
          </h2>
          <p className="text-sm text-text-secondary text-center">
            {isExpired
              ? "This ticket can no longer be used at the pump."
              : "Please show this QR code to the pump attendant at the station."}
          </p>
        </div>

        {/* ── COUNTDOWN TIMER ── */}
        <div className="bg-bg-surface rounded-2xl px-4 py-3 mb-5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A0A0A0" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span className="text-xs text-text-secondary uppercase tracking-wider">
                Valid For
              </span>
            </div>

            {/* Time display — red when under 10 mins.
                role="timer" lets screen readers know this is a countdown. */}
            <span
              role="timer"
              className={`text-xl font-bold tracking-widest ${
                isUrgent ? "text-status-chaos" : "text-accent"
              }`}
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {isExpired ? "EXPIRED" : formatCountdown(timeLeft)}
            </span>
          </div>

          {/* Progress bar — depletes as time runs out */}
          <div className="h-1.5 bg-bg-surface-high rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                isUrgent ? "bg-status-chaos" : "bg-accent"
              }`}
              style={{ width: `${Math.min(100, (timeLeft / totalSeconds) * 100)}%` }}
            />
          </div>
        </div>

        {/* ── QR CODE CARD ── */}
        {/* White background is intentional — maximises QR contrast for scanning */}
        <div className="bg-white rounded-3xl p-6 flex flex-col items-center gap-4 mb-5 shadow-xl">
          {!isExpired ? (
            // width 100% + max 200px: shrinks on very small phones instead of overflowing
            <QRCodeSVG
              value={ticket.ticket_ref}
              size={200}
              style={{ width: "100%", maxWidth: 200, height: "auto" }}
              bgColor="#FFFFFF"
              fgColor="#0D0D0D"
              level="H" // H = highest error correction (more dots = more reliable scan)
            />
          ) : (
            <div className="w-full max-w-50 aspect-square flex items-center justify-center bg-gray-100 rounded-xl">
              <p className="text-status-chaos font-bold text-lg">EXPIRED</p>
            </div>
          )}

          <div className="flex flex-col items-center gap-1">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest">
              Ticket ID
            </p>
            <p className="text-base font-bold text-gray-900 tracking-wider">
              {ticket.ticket_ref}
            </p>
          </div>
        </div>

        {/* ── TICKET DETAILS ── */}
        <div className="bg-bg-surface rounded-2xl p-4 mb-5">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-border">
            <div className="min-w-0">
              <p className="text-[10px] text-text-secondary uppercase tracking-wider">
                Station
              </p>
              <p className="text-sm font-semibold text-text-primary">
                {ticket.station_name}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[10px] text-text-secondary uppercase tracking-wider">
                Type
              </p>
              <p className="text-sm font-semibold text-text-primary">
                {ticket.fuel_type}
              </p>
            </div>
          </div>

          <div className="flex items-start justify-between gap-3 pt-4">
            <div>
              <p className="text-[10px] text-text-secondary uppercase tracking-wider">
                Volume
              </p>
              <p className="text-sm font-semibold text-text-primary">
                {ticket.volume_litres.toFixed(2)} Litres
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-text-secondary uppercase tracking-wider">
                Amount Paid
              </p>
              <p
                className="text-sm font-semibold text-accent"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {formatPrice(ticket.amount_paid)}
              </p>
            </div>
          </div>
        </div>

        {/* ── ACTION BUTTONS ── */}
        <div className="flex flex-col gap-3">
          <Button fullWidth size="lg" onClick={() => navigate("/history")}>
            <span className="flex items-center gap-2">
              <ListChecks size={18} />
              My Tickets
            </span>
          </Button>

          <Button fullWidth size="lg" variant="secondary" onClick={handleShare}>
            <span className="flex items-center gap-2">
              <Share2 size={18} />
              {copied ? "Copied!" : "Share Ticket"}
            </span>
          </Button>
        </div>

        <div className="flex items-center justify-center gap-2 mt-4">
          <Info size={13} className="text-text-secondary shrink-0" />
          <p className="text-xs text-text-secondary">
            Keep your screen brightness high for easier scanning
          </p>
        </div>

      </div>
    </div>
  );
}
