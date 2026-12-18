// Mock wallet data — stands in for GET /api/wallet until the backend exists.
// Dates are relative to "now" so the history always looks recent.

const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString();

export const mockWallet = {
  balance: 2845.5,
  currency: "NGN",
  cards_on_file: ["VISA", "MC"],
};

export const mockTransactions = [
  {
    id: "txn-001",
    type: "topup", // topup | fuel_payment | withdrawal
    label: "Top Up via Visa •••• 4242",
    amount: 5000,
    status: "COMPLETED", // COMPLETED | PENDING | FAILED
    created_at: hoursAgo(5),
  },
  {
    id: "txn-002",
    type: "fuel_payment",
    label: "Fuel Payment - Shell",
    amount: -7845,
    status: "COMPLETED",
    created_at: hoursAgo(30),
  },
  {
    id: "txn-003",
    type: "withdrawal",
    label: "Wallet Withdrawal",
    amount: -1200,
    status: "PENDING",
    created_at: hoursAgo(72),
  },
];
