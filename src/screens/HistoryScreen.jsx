// src/screens/HistoryScreen.jsx
// All of the user's fuel tickets. Tap one to open its QR code again.

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { ChevronRight, Ticket } from "lucide-react";
import Button from "../components/Button";
import useAppStore, { isTicketExpired } from "../store/useAppStore";
import { formatPrice } from "../utils/formatters";

export default function HistoryScreen() {
  const navigate = useNavigate();
  const tickets = useAppStore((s) => s.tickets);

  // Re-render every 30s so a ticket flips from Active → Expired on its own
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-dvh px-4 pt-safe pb-nav">
      <h1 className="text-lg font-bold text-text-primary mb-5">My Tickets</h1>

      {tickets.length === 0 ? (
        <div className="flex flex-col items-center gap-3 text-center mt-16">
          <div className="w-14 h-14 rounded-2xl bg-bg-surface border border-border flex items-center justify-center">
            <Ticket size={24} className="text-text-secondary" />
          </div>
          <p className="text-sm text-text-secondary">
            No tickets yet. Reserve fuel from the map and it will show up here.
          </p>
          <Button size="sm" onClick={() => navigate("/map")}>Find fuel</Button>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {tickets.map((ticket) => {
            const expired = isTicketExpired(ticket, now);
            return (
              <li key={ticket.id}>
                <button
                  onClick={() => navigate(`/ticket/${ticket.id}`)}
                  className="w-full flex items-center gap-3 bg-bg-surface rounded-2xl p-4 text-left"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-text-primary truncate">
                        {ticket.station_name}
                      </p>
                      <span
                        className={`shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          expired
                            ? "bg-bg-surface-high text-text-secondary"
                            : "bg-status-available/10 text-status-available"
                        }`}
                      >
                        {expired ? "Expired" : "Active"}
                      </span>
                    </div>
                    <p className="text-xs text-text-secondary truncate">
                      {ticket.volume_litres}L · {formatPrice(ticket.amount_paid)} ·{" "}
                      {formatDistanceToNow(new Date(ticket.created_at), { addSuffix: true })}
                    </p>
                    <p className="text-[11px] text-text-secondary/70 mt-0.5">
                      {ticket.ticket_ref}
                    </p>
                  </div>
                  <ChevronRight size={18} className="text-text-secondary shrink-0" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
