// Global state for the entire app using Zustand.
//
// `persist` saves the parts listed in `partialize` to localStorage, so a page
// refresh no longer logs you out or loses your tickets. This also means you
// can test the whole app with no backend: your session and tickets live in
// the browser. (Clear them with Logout, or localStorage.clear() in devtools.)

import { create } from "zustand";
import { persist } from "zustand/middleware";

// A ticket is "expired" once its expires_at time has passed.
// We derive this instead of storing it, so it can never go stale.
export function isTicketExpired(ticket, now = Date.now()) {
  return new Date(ticket.expires_at).getTime() <= now;
}

const useAppStore = create(
  persist(
    (set) => ({
      // --- AUTH ---
      user: null, // { id, name, email, fuel_points }
      authToken: null, // JWT string — attached to every API request once there's a backend
      setSession: ({ user, token }) => set({ user, authToken: token }),
      // Logging out also clears tickets: they belong to the account.
      logout: () => set({ user: null, authToken: null, tickets: [] }),

      // --- TICKETS (newest first) ---
      tickets: [],
      addTicket: (ticket, pointsEarned = 0) =>
        set((state) => ({
          tickets: [ticket, ...state.tickets],
          user: state.user
            ? { ...state.user, fuel_points: state.user.fuel_points + pointsEarned }
            : state.user,
        })),

      // --- STATIONS (map data, reloaded on every visit so not persisted) ---
      stations: [],
      setStations: (stations) => set({ stations }),

      // When user taps a map pin, we store that station here.
      // BottomSheet opens when this is not null.
      selectedStation: null,
      setSelectedStation: (station) => set({ selectedStation: station }),
      clearSelectedStation: () => set({ selectedStation: null }),

      // --- MAP STATS (bottom bar on map screen) ---
      marketStats: null, // { lagos_average_pms, price_trend_percent, trend_direction }
      setMarketStats: (stats) => set({ marketStats: stats }),
    }),
    {
      name: "fuelup-store",
      partialize: (state) => ({
        user: state.user,
        authToken: state.authToken,
        tickets: state.tickets,
      }),
    }
  )
);

export default useAppStore;
