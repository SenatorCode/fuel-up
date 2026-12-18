import { useNavigate, useLocation } from "react-router-dom";
import { Map, Wallet, QrCode, Clock, Trophy } from "lucide-react";

const TABS = [
  { id: "map",     label: "Map",     Icon: Map,    path: "/map"     },
  { id: "wallet",  label: "Wallet",  Icon: Wallet, path: "/wallet"  },
  { id: "scan",    label: "Scan",    Icon: QrCode, path: "/scan"    },
  { id: "history", label: "History", Icon: Clock,  path: "/history" },
  { id: "rewards", label: "Rewards", Icon: Trophy, path: "/rewards" },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation(); // tells us the current URL path

  return (
    // `inset-x-0 mx-auto max-w-md` = full width on phones, but centred and the
    // same width as the app column on bigger screens (fixed elements ignore
    // their parent's width, so we have to cap it ourselves).
    <nav
      aria-label="Main navigation"
      className="
        fixed bottom-0 inset-x-0 mx-auto max-w-md z-50
        flex items-start justify-around
        px-2 pt-1
        bg-bg-base/90 backdrop-blur-md
        border-t border-border
      "
      style={{ height: "calc(4rem + env(safe-area-inset-bottom))", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {TABS.map(({ id, label, Icon, path }) => {
        // Tab is active on its own page (and on child pages such as /ticket/…
        // for the History tab, so you always know where you are)
        const isActive =
          location.pathname === path ||
          (id === "history" && location.pathname.startsWith("/ticket/"));

        return (
          <button
            key={id}
            onClick={() => navigate(path)}
            aria-current={isActive ? "page" : undefined}
            className="flex flex-col items-center justify-center gap-1 flex-1 h-14"
          >
            <Icon
              size={22}
              className={isActive ? "text-accent" : "text-text-secondary"}
            />
            <span className={`text-[10px] font-medium ${
              isActive ? "text-accent" : "text-text-secondary"
            }`}>
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
