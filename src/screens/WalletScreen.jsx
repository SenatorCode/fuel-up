// src/screens/WalletScreen.jsx
// Balance, Fuel Points and transaction history.
// Fuel payments you make in the app show up here too (built from your tickets).

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ArrowDownLeft, ArrowUpRight, Fuel, LogOut, Star } from "lucide-react";
import Button from "../components/Button";
import useAppStore from "../store/useAppStore";
import { fetchWallet } from "../api";
import { formatPrice } from "../utils/formatters";

const TXN_ICONS = {
  topup: ArrowDownLeft,
  withdrawal: ArrowUpRight,
  fuel_payment: Fuel,
};

const STATUS_STYLES = {
  COMPLETED: "text-status-available",
  PENDING: "text-status-warning",
  FAILED: "text-status-chaos",
};

export default function WalletScreen() {
  const navigate = useNavigate();
  const user = useAppStore((s) => s.user);
  const tickets = useAppStore((s) => s.tickets);
  const logout = useAppStore((s) => s.logout);

  const [data, setData] = useState(null); // { wallet, transactions }
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchWallet()
      .then((result) => !cancelled && setData(result))
      .catch(() => !cancelled && setError("Couldn't load your wallet."));
    // Cleanup flag: if you leave the screen before the request finishes we
    // must not set state on a screen that's gone.
    return () => {
      cancelled = true;
    };
  }, []);

  // Merge server transactions with payments made in this session, newest first
  const transactions = useMemo(() => {
    if (!data) return [];
    const fromTickets = tickets.map((t) => ({
      id: `txn-${t.id}`,
      type: "fuel_payment",
      label: `Fuel Payment - ${t.station_name}`,
      amount: -t.amount_paid,
      status: "COMPLETED",
      created_at: t.created_at,
    }));
    return [...fromTickets, ...data.transactions].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
  }, [data, tickets]);

  function handleLogout() {
    logout();
    navigate("/auth", { replace: true });
  }

  return (
    <div className="min-h-dvh px-4 pt-safe pb-nav">

      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-xs text-text-secondary">Signed in as</p>
          <h1 className="text-lg font-bold text-text-primary">{user?.name}</h1>
        </div>
        <button
          onClick={handleLogout}
          className="h-11 px-3 flex items-center gap-2 text-sm text-text-secondary"
        >
          <LogOut size={16} />
          Log out
        </button>
      </div>

      {/* ── BALANCE CARD ── */}
      <div className="bg-accent rounded-3xl p-5 mb-5 shadow-lg shadow-accent/20">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/70">
          Wallet Balance
        </p>
        <p
          className="text-4xl font-bold text-white mt-1"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {data ? formatPrice(data.wallet.balance) : "—"}
        </p>
        <div className="flex items-center gap-2 mt-4 text-white/90 text-sm">
          <Star size={14} fill="currentColor" />
          <span>{(user?.fuel_points ?? 0).toLocaleString()} Fuel Points</span>
        </div>
      </div>

      {/* ── TRANSACTIONS ── */}
      <h2 className="text-xs font-semibold uppercase tracking-widest text-text-secondary mb-3">
        Recent Transactions
      </h2>

      {error && (
        <p role="alert" className="text-status-chaos text-sm">{error}</p>
      )}
      {!data && !error && (
        <p role="status" className="text-sm text-text-secondary">Loading…</p>
      )}

      <ul className="flex flex-col gap-2">
        {transactions.map((txn) => {
          const Icon = TXN_ICONS[txn.type] ?? Fuel;
          const isCredit = txn.amount > 0;
          return (
            <li
              key={txn.id}
              className="flex items-center gap-3 bg-bg-surface rounded-2xl p-3"
            >
              <div className="w-10 h-10 rounded-full bg-bg-surface-high flex items-center justify-center shrink-0">
                <Icon size={18} className="text-text-secondary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary truncate">
                  {txn.label}
                </p>
                <p className="text-xs text-text-secondary">
                  {format(new Date(txn.created_at), "d MMM, h:mm a")} ·{" "}
                  <span className={STATUS_STYLES[txn.status]}>
                    {txn.status.charAt(0) + txn.status.slice(1).toLowerCase()}
                  </span>
                </p>
              </div>
              <p
                className={`text-sm font-semibold shrink-0 ${
                  isCredit ? "text-status-available" : "text-text-primary"
                }`}
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {isCredit ? "+" : "−"}
                {formatPrice(Math.abs(txn.amount))}
              </p>
            </li>
          );
        })}
      </ul>

      {data && transactions.length === 0 && (
        <Button variant="ghost" fullWidth onClick={() => navigate("/map")}>
          Find fuel
        </Button>
      )}
    </div>
  );
}
