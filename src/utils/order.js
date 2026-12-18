// Pure pricing maths, kept out of the component so it's easy to unit test.
import { SERVICE_FEE_RATE } from "../config";

// calculateOrder(850, 20) → { fuelCost: 17000, serviceFee: 340, total: 17340 }
export function calculateOrder(pricePerLitre, litres) {
  const fuelCost = pricePerLitre * litres;
  const serviceFee = Math.round(fuelCost * SERVICE_FEE_RATE);
  return { fuelCost, serviceFee, total: fuelCost + serviceFee };
}
