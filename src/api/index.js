// The ONLY place screens talk to "the server".
//
// WHY THIS FILE EXISTS
// Before, each screen faked its own network call with setTimeout. When the
// backend arrives you'd have to hunt through every screen. Now screens call
// these functions, and today they're answered by local mock data.
//
// WHEN THE BACKEND IS READY
// Keep the same function names and return shapes, but make them call axios
// (e.g. `axios.post(`${import.meta.env.VITE_API_BASE_URL}/auth/login`, ...)`).
// No screen needs to change. Tip: split into api/mock.js + api/http.js and
// pick one here with an env flag.
//
// MOCK LOGIN RULES (so you can test both paths)
//   - email must contain "@"
//   - password must be at least 6 characters, otherwise "Incorrect email or password."

import { mockStations } from "../mock/stations";
import { mockWallet, mockTransactions } from "../mock/wallet";
import { calculateOrder } from "../utils/order";
import {
  MIN_LITRES,
  MAX_LITRES,
  RESERVATION_MINUTES,
  NAIRA_PER_POINT,
} from "../config";

export const isMockApi = true;

// Fake network delay. Tests set this to 0 so they run instantly.
let latencyMs = 600;
export function setMockLatency(ms) {
  latencyMs = ms;
}
const wait = (ms = latencyMs) =>
  ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();

// Errors from the API have a readable message the UI can show directly.
export class ApiError extends Error {}

// ---------- AUTH ----------
export async function login({ email, password }) {
  await wait();
  if (!email || !email.includes("@")) {
    throw new ApiError("Enter a valid email address.");
  }
  if (!password || password.length < 6) {
    throw new ApiError("Incorrect email or password.");
  }
  // "ada.lovelace@x.com" → "Ada Lovelace"
  const name = email
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");

  return {
    user: { id: "user-001", name: name || "Driver", email, fuel_points: 1250 },
    token: "mock-token",
  };
}

// ---------- STATIONS ----------
export async function fetchStations() {
  await wait();
  // structuredClone so callers can't accidentally mutate the mock source
  return structuredClone(mockStations);
}

export async function fetchMarketStats() {
  await wait(latencyMs / 2);
  const prices = mockStations.map((s) => s.pms_price);
  const average = prices.reduce((sum, p) => sum + p, 0) / prices.length;
  return {
    lagos_average_pms: Math.round(average * 100) / 100,
    price_trend_percent: 2.4,
    trend_direction: "up",
  };
}

// ---------- RESERVATIONS ----------
// Returns the new ticket plus the points earned. The caller saves it in the store.
export async function createReservation({ stationId, litres }) {
  await wait(latencyMs * 2);

  const station = mockStations.find((s) => s.id === stationId);
  if (!station) throw new ApiError("That station could not be found.");
  if (!Number.isInteger(litres) || litres < MIN_LITRES || litres > MAX_LITRES) {
    throw new ApiError(`Choose between ${MIN_LITRES} and ${MAX_LITRES} litres.`);
  }

  const { total } = calculateOrder(station.pms_price, litres);
  const now = Date.now();
  const random = Math.random().toString(36).slice(2, 6);

  const ticket = {
    // Not crypto.randomUUID(): it only exists on https/localhost, so it would
    // crash when you test on your phone over http://192.168.x.x
    id: `ticket-${now.toString(36)}${random}`,
    ticket_ref: `FUEL-${new Date(now).getFullYear()}-LG-${String(
      Math.floor(Math.random() * 10000)
    ).padStart(4, "0")}`,
    station_id: station.id,
    station_name: station.name,
    station_address: station.address,
    fuel_type: "PMS (Petrol)",
    volume_litres: litres,
    amount_paid: total,
    created_at: new Date(now).toISOString(),
    expires_at: new Date(now + RESERVATION_MINUTES * 60 * 1000).toISOString(),
  };

  return { ticket, points_earned: Math.floor(total / NAIRA_PER_POINT) };
}

// ---------- WALLET ----------
export async function fetchWallet() {
  await wait();
  return {
    wallet: { ...mockWallet },
    transactions: structuredClone(mockTransactions),
  };
}
