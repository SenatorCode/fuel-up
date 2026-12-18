import { describe, it, expect } from "vitest";
import { formatPrice, formatCountdown, getQueueConfig } from "./formatters";
import { calculateOrder } from "./order";

describe("formatPrice", () => {
  it("formats whole naira without decimals", () => {
    expect(formatPrice(850)).toBe("₦850");
    expect(formatPrice(17340)).toBe("₦17,340");
  });
  it("shows two decimals when there are kobo", () => {
    expect(formatPrice(2845.5)).toBe("₦2,845.50");
  });
});

describe("formatCountdown", () => {
  it("formats seconds as HH:MM:SS", () => {
    expect(formatCountdown(3725)).toBe("01:02:05");
    expect(formatCountdown(0)).toBe("00:00:00");
  });
  it("never goes negative", () => {
    expect(formatCountdown(-5)).toBe("00:00:00");
  });
});

describe("calculateOrder", () => {
  it("adds a 2% service fee to the fuel cost", () => {
    expect(calculateOrder(850, 20)).toEqual({
      fuelCost: 17000,
      serviceFee: 340,
      total: 17340,
    });
  });
});

describe("getQueueConfig", () => {
  it("falls back to Unknown for unexpected statuses", () => {
    expect(getQueueConfig("???").label).toBe("Unknown");
  });
});
