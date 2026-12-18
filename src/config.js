// App-wide constants. Keeping them in ONE place means the checkout copy,
// the ticket timer and the mock API can never disagree with each other
// (before this file, checkout said "1 hour" but the ticket timer ran 2 hours).

// How long a paid reservation stays valid
export const RESERVATION_MINUTES = 60;

// Service fee charged on top of the fuel cost (2%)
export const SERVICE_FEE_RATE = 0.02;

// Litre limits for the checkout stepper
export const MIN_LITRES = 1;
export const MAX_LITRES = 100;

// 1 Fuel Point is earned for every ₦100 spent
export const NAIRA_PER_POINT = 100;
