# FuelUp

Mobile-first React app for finding fuel stations, checking prices/queues, and reserving fuel with a QR ticket.
Stack: React 19, Vite, Tailwind v4, Zustand, React Router, Radix Dialog, Framer Motion.

## Run it (no backend needed)

```bash
npm install
npm run dev        # http://localhost:5173
npm run dev:host   # also reachable from your phone on the same Wi-Fi
npm test           # unit + end-to-end flow tests (all on mock data)
npm run lint
```

**Demo login:** any email + a password of 6+ characters (shorter → "Incorrect email or password", so you can test the error path).
Your session and tickets are saved in `localStorage`; "Log out" (Wallet screen) clears them.

## How the "no backend" setup works

Screens never fake the network themselves. They call `src/api/index.js`, which is answered by `src/mock/*`.
When the real backend exists, re-implement the functions in `src/api/index.js` with axios
(same names, same return shapes) and no screen needs to change.

## Not wired up yet
Notifications, Settings, Locate me, View Trend, Forgot Password, Create Account, Scan, Rewards, Contribute,
and the real map (`MockMap` is a placeholder).
