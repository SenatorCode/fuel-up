// src/screens/MapScreen.jsx
// Screen 2 — Main map dashboard.
//
// STRUCTURE (bottom to top in z-index):
//   1. MockMap          — fills entire screen, the background
//   2. Top UI layer     — logo, search bar, filter pills (floats over map)
//   3. Market stats bar — Lagos average price bar above bottom nav
//   4. BottomNav        — rendered by the layout route in App.jsx
//   5. BottomSheet      — slides up over everything when a pin is tapped
//
// STATE:
//   selectedStation (Zustand) — null = sheet closed, object = sheet open
//   activeFilters             — which filter pills are on (they can be combined)
//   searchQuery               — controlled search input value

import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Search, SlidersHorizontal, Locate, Bell, Settings, SearchX } from "lucide-react";
import MockMap from "../components/MockMap";
import BottomSheet from "../components/BottomSheet";
import FilterPill from "../components/FilterPill";
import StationSheet from "../components/StationSheet";
import Button from "../components/Button";
import useAppStore from "../store/useAppStore";
import { fetchStations, fetchMarketStats } from "../api";
import { formatPrice } from "../utils/formatters";

const FILTERS = [
  { id: "pms",    label: "PMS Available", test: (s) => s.pms_available },
  { id: "diesel", label: "Diesel",        test: (s) => s.diesel_available },
  { id: "5km",    label: "<5km",          test: (s) => s.distance_km < 5 },
  { id: "open",   label: "Open Now",      test: (s) => s.is_open },
];

export default function MapScreen() {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState(["pms"]);
  const [loadError, setLoadError] = useState("");

  // Read and control shared state from the global Zustand store
  const stations = useAppStore((s) => s.stations);
  const setStations = useAppStore((s) => s.setStations);
  const marketStats = useAppStore((s) => s.marketStats);
  const setMarketStats = useAppStore((s) => s.setMarketStats);
  const selectedStation = useAppStore((s) => s.selectedStation);
  const setSelectedStation = useAppStore((s) => s.setSelectedStation);
  const clearSelectedStation = useAppStore((s) => s.clearSelectedStation);

  // Load map data. useCallback keeps the function identity stable so the
  // effect below (and the Retry button) can both use it safely.
  const loadData = useCallback(async () => {
    setLoadError("");
    try {
      const [stationList, stats] = await Promise.all([
        fetchStations(),
        fetchMarketStats(),
      ]);
      setStations(stationList);
      setMarketStats(stats);
    } catch {
      setLoadError("Couldn't load stations. Check your connection and try again.");
    }
  }, [setStations, setMarketStats]);

  useEffect(() => {
    // Defer one tick: the lint rule (rightly) dislikes setState being called
    // synchronously inside an effect body.
    const id = setTimeout(loadData, 0);
    return () => clearTimeout(id);
  }, [loadData]);

  // Apply the search text + every active filter. useMemo = only recompute
  // when one of those inputs changes, not on every render.
  const visibleStations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const tests = FILTERS.filter((f) => activeFilters.includes(f.id)).map((f) => f.test);

    return stations.filter((station) => {
      const matchesSearch =
        !query ||
        station.name.toLowerCase().includes(query) ||
        station.address.toLowerCase().includes(query);
      return matchesSearch && tests.every((test) => test(station));
    });
  }, [stations, searchQuery, activeFilters]);

  function toggleFilter(id) {
    setActiveFilters((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  }

  function clearAllFilters() {
    setSearchQuery("");
    setActiveFilters([]);
  }

  const isLoading = stations.length === 0 && !loadError;
  const showEmptyState = !isLoading && !loadError && visibleStations.length === 0;

  return (
    // fixed + inset-x-0 + mx-auto + max-w-md = full screen on phones,
    // phone-width centred column on desktop. h-dvh = real visible height.
    <div className="fixed inset-x-0 top-0 mx-auto max-w-md h-dvh bg-bg-base">

      {/* ── LAYER 1: MAP (fills entire screen) ── */}
      <div className="absolute inset-0">
        <MockMap stations={visibleStations} onPinClick={setSelectedStation} />
      </div>

      {/* ── LAYER 2: TOP FLOATING UI ── */}
      {/* pointer-events-none on the wrapper div means touches pass through
          to the map. We then re-enable pointer-events on each interactive
          child individually so they still respond to taps */}
      <div className="absolute top-0 left-0 right-0 z-10 pointer-events-none">

        {/* Top bar — logo + notification + settings icons */}
        <div className="flex items-center justify-between px-4 pt-safe pb-3 pointer-events-auto">

          {/* FuelUp logo mark — small version for the map header */}
          <div className="w-10 h-10 rounded-xl bg-bg-surface border border-border flex items-center justify-center">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M13 2L4.5 13.5H12L11 22L19.5 10.5H12L13 2Z" fill="#0066FF" />
            </svg>
          </div>

          {/* Right side icons (44px = comfortable thumb target) */}
          <div className="flex items-center gap-2">
            <button
              aria-label="Notifications"
              className="w-11 h-11 rounded-full bg-bg-surface/80 border border-border flex items-center justify-center"
            >
              <Bell size={18} className="text-text-secondary" />
            </button>
            <button
              aria-label="Settings"
              className="w-11 h-11 rounded-full bg-bg-surface/80 border border-border flex items-center justify-center"
            >
              <Settings size={18} className="text-text-secondary" />
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div className="px-4 pb-3 pointer-events-auto">
          <div className="flex items-center gap-3 bg-bg-surface/95 backdrop-blur-sm border border-border rounded-2xl px-4 h-12 shadow-lg">
            <Search size={16} className="text-text-secondary shrink-0" />
            {/* text-base (16px): smaller and iOS Safari zooms the page on focus */}
            <input
              type="search"
              aria-label="Search fuel stations"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fuel stations in Lagos..."
              className="flex-1 min-w-0 bg-transparent text-text-primary placeholder:text-text-secondary text-base focus:outline-none"
            />
          </div>
        </div>

        {/* Filter pills — horizontal scroll row */}
        <div className="pb-3 pointer-events-auto">
          <div className="flex items-center gap-2 px-4 overflow-x-auto scrollbar-hide">
            <button
              aria-label="More filters"
              className="shrink-0 w-10 h-10 rounded-full bg-bg-surface/95 border border-border flex items-center justify-center"
            >
              <SlidersHorizontal size={16} className="text-text-secondary" />
            </button>

            {FILTERS.map((filter) => (
              <FilterPill
                key={filter.id}
                label={filter.label}
                isActive={activeFilters.includes(filter.id)}
                onClick={() => toggleFilter(filter.id)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ── STATUS MESSAGES (loading / error / no results) ── */}
      {isLoading && (
        <div role="status" className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
          <div className="flex items-center gap-3 bg-bg-surface border border-border rounded-2xl px-4 py-3">
            <span className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
            <span className="text-sm text-text-secondary">Loading stations…</span>
          </div>
        </div>
      )}

      {loadError && (
        <div role="alert" className="absolute inset-x-4 top-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-3 bg-bg-surface border border-border rounded-2xl p-5 text-center">
          <p className="text-sm text-text-primary">{loadError}</p>
          <Button size="sm" onClick={loadData}>Try again</Button>
        </div>
      )}

      {showEmptyState && (
        <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-3 bg-bg-surface border border-border rounded-2xl p-5 text-center">
          <SearchX size={24} className="text-text-secondary" />
          <p className="text-sm text-text-primary">No stations match your search.</p>
          <Button size="sm" variant="ghost" onClick={clearAllFilters}>Clear search &amp; filters</Button>
        </div>
      )}

      {/* ── LAYER 3: LOCATE ME BUTTON (bottom right, floating) ── */}
      <button
        aria-label="Locate me"
        className="
          absolute right-4 z-10
          w-12 h-12 rounded-full
          bg-bg-surface border border-border
          flex items-center justify-center shadow-lg
        "
        style={{ bottom: "calc(4rem + env(safe-area-inset-bottom) + 88px)" }}
      >
        <Locate size={20} className="text-accent" />
      </button>

      {/* ── LAYER 4: MARKET STATS BAR (just above bottom nav) ── */}
      <div
        className="absolute left-0 right-0 z-10 mx-4"
        style={{ bottom: "calc(4rem + env(safe-area-inset-bottom) + 8px)" }}
      >
        <div className="bg-bg-surface/95 backdrop-blur-sm border border-border rounded-2xl px-4 py-3 flex items-center justify-between gap-3">

          {/* Left — icon + label + price */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="#0066FF">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-text-secondary uppercase tracking-wider">
                Lagos Average PMS
              </p>
              <p className="text-base font-bold text-text-primary">
                {marketStats ? formatPrice(marketStats.lagos_average_pms) : "—"}
                <span className="text-xs font-normal text-text-secondary ml-1">
                  /Litre
                </span>
              </p>
            </div>
          </div>

          {/* Right — trend percentage + view trend link */}
          {marketStats && (
            <div className="flex items-center gap-3 shrink-0">
              {/* Rising prices are bad news for drivers → amber, falling → green */}
              <span
                className={`text-xs font-semibold ${
                  marketStats.trend_direction === "up"
                    ? "text-status-warning"
                    : "text-status-available"
                }`}
              >
                {marketStats.trend_direction === "up" ? "↑" : "↓"} {marketStats.price_trend_percent}%
              </span>
              <button className="text-xs text-accent font-medium py-2 max-[359px]:hidden">
                View Trend
              </button>
            </div>
          )}

        </div>
      </div>

      {/* ── LAYER 5: BOTTOM SHEET (station details) ── */}
      {/* isOpen is true whenever a station is selected in Zustand.
          onClose clears the selection which sets isOpen back to false. */}
      <BottomSheet
        isOpen={selectedStation !== null}
        onClose={clearSelectedStation}
        title={selectedStation ? `${selectedStation.name} details` : "Station details"}
      >
        {/* Only render StationSheet content when a station is actually selected.
            The && guard prevents errors from trying to read null.station.name */}
        {selectedStation && (
          <StationSheet
            station={selectedStation}
            onReserve={() => {
              // Clear the sheet first, then navigate to checkout
              // Pass the station object via router state so CheckoutScreen can read it
              clearSelectedStation();
              navigate("/checkout", { state: { station: selectedStation } });
            }}
          />
        )}
      </BottomSheet>

    </div>
  );
}
