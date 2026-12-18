import { describe, it, expect, beforeAll } from "vitest";
import {
  login,
  fetchStations,
  fetchMarketStats,
  createReservation,
  setMockLatency,
  ApiError,
} from "./index";
import { RESERVATION_MINUTES } from "../config";

beforeAll(() => setMockLatency(0)); // no artificial delay in tests

describe("mock login", () => {
  it("returns a user and token for valid credentials", async () => {
    const { user, token } = await login({ email: "ada.lovelace@fuelup.ng", password: "secret1" });
    expect(user.name).toBe("Ada Lovelace");
    expect(token).toBeTruthy();
  });

  it("rejects a short password with a user-friendly message", async () => {
    await expect(login({ email: "a@b.com", password: "123" })).rejects.toThrow(
      "Incorrect email or password."
    );
  });

  it("rejects an invalid email", async () => {
    await expect(login({ email: "nope", password: "secret1" })).rejects.toBeInstanceOf(ApiError);
  });
});

describe("stations", () => {
  it("returns stations and a market average that matches them", async () => {
    const stations = await fetchStations();
    const stats = await fetchMarketStats();
    const prices = stations.map((s) => s.pms_price);
    expect(stats.lagos_average_pms).toBeGreaterThanOrEqual(Math.min(...prices));
    expect(stats.lagos_average_pms).toBeLessThanOrEqual(Math.max(...prices));
  });
});

describe("createReservation", () => {
  it("creates a ticket valid for the configured duration with the right price", async () => {
    const { ticket, points_earned } = await createReservation({ stationId: "station-001", litres: 20 });
    expect(ticket.amount_paid).toBe(17340);
    expect(points_earned).toBe(173);
    const minutes =
      (new Date(ticket.expires_at) - new Date(ticket.created_at)) / 60000;
    expect(minutes).toBe(RESERVATION_MINUTES);
  });

  it("gives every ticket a different id", async () => {
    const a = await createReservation({ stationId: "station-001", litres: 5 });
    const b = await createReservation({ stationId: "station-001", litres: 5 });
    expect(a.ticket.id).not.toBe(b.ticket.id);
  });

  it("rejects unknown stations and out-of-range litres", async () => {
    await expect(createReservation({ stationId: "nope", litres: 5 })).rejects.toBeInstanceOf(ApiError);
    await expect(createReservation({ stationId: "station-001", litres: 0 })).rejects.toBeInstanceOf(ApiError);
    await expect(createReservation({ stationId: "station-001", litres: 101 })).rejects.toBeInstanceOf(ApiError);
  });
});
