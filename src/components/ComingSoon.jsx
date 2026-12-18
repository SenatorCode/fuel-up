// Shared placeholder for screens that aren't built yet.
// The BottomNav comes from the layout route, so users are never stuck here.

import { Construction } from "lucide-react";

export default function ComingSoon({ title }) {
  return (
    <div className="min-h-dvh pb-nav flex flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="w-14 h-14 rounded-2xl bg-bg-surface border border-border flex items-center justify-center">
        <Construction size={24} className="text-text-secondary" />
      </div>
      <h1 className="text-lg font-bold text-text-primary">{title}</h1>
      <p className="text-sm text-text-secondary">Coming soon</p>
    </div>
  );
}
