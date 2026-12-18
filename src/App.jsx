// All routes and screen components are defined here. This is the main entry point for the app's UI.
// Each Route maps a URL path to a screen component.

import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import AuthScreen from "./screens/AuthScreen";
import MapScreen from "./screens/MapScreen";
import StationScreen from "./screens/StationScreen";
import CheckoutScreen from "./screens/CheckoutScreen";
import TicketScreen from "./screens/TicketScreen";
import WalletScreen from "./screens/WalletScreen";
import HistoryScreen from "./screens/HistoryScreen";
import ScanScreen from "./screens/ScanScreen";
import ContributeScreen from "./screens/ContributeScreen";
import RewardsScreen from "./screens/RewardsScreen";
import BottomNav from "./components/BottomNav";
import useAppStore from "./store/useAppStore";

// AppShell — on a phone this is simply full screen. On a tablet/desktop it
// becomes a centred phone-width column so nothing stretches absurdly wide.
// (The `max-w-md` on fixed elements like BottomNav matches this width.)
function AppShell({ children }) {
  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-md bg-bg-base md:border-x md:border-border">
      {children}
    </div>
  );
}

// ProtectedLayout — redirects to /auth if the user is not logged in, and
// shows the BottomNav under every protected screen. Because it's a layout
// route, individual screens no longer need to render <BottomNav /> themselves.
function ProtectedLayout() {
  const user = useAppStore((s) => s.user);

  if (!user) return <Navigate to="/auth" replace />;

  return (
    <>
      <Outlet />
      <BottomNav />
    </>
  );
}

// If you're already logged in there's no reason to see the login form again.
function PublicOnly({ children }) {
  const user = useAppStore((s) => s.user);
  return user ? <Navigate to="/map" replace /> : children;
}

export default function App() {
  return (
    <AppShell>
      <Routes>
        {/* Default: redirect root to /map (which sends you to /auth if logged out) */}
        <Route path="/" element={<Navigate to="/map" replace />} />

        {/* Public route — no login needed */}
        <Route
          path="/auth"
          element={
            <PublicOnly>
              <AuthScreen />
            </PublicOnly>
          }
        />

        {/* Protected routes — must be logged in */}
        <Route element={<ProtectedLayout />}>
          <Route path="/map" element={<MapScreen />} />
          <Route path="/station" element={<StationScreen />} />
          <Route path="/checkout" element={<CheckoutScreen />} />
          {/* The ticket id is in the URL, so a refresh keeps you on the same ticket */}
          <Route path="/ticket/:ticketId" element={<TicketScreen />} />
          <Route path="/wallet" element={<WalletScreen />} />
          <Route path="/history" element={<HistoryScreen />} />
          <Route path="/scan" element={<ScanScreen />} />
          <Route path="/contribute" element={<ContributeScreen />} />
          <Route path="/rewards" element={<RewardsScreen />} />
        </Route>

        {/* Catch-all: any unknown URL goes to the map (or auth if logged out) */}
        <Route path="*" element={<Navigate to="/map" replace />} />
      </Routes>
    </AppShell>
  );
}
