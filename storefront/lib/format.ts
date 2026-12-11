/**
 * Formats a numeric amount in Indian Rupees (e.g. 1699 -> "₹1,699").
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

/**
 * Formats a discount percentage (e.g. 30 -> "30% OFF").
 */
export function formatDiscount(percent: number): string {
  if (percent <= 0) {
    return "";
  }
  return `${Math.round(percent)}% OFF`;
}
