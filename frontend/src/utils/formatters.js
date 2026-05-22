/** Format a lakh value → "₹6.24L" */
export const formatLakh = (val) =>
  `₹${Number(val).toFixed(2)}L`;

/** Format km with Indian locale → "45,000 km" */
export const formatKm = (val) =>
  `${Number(val).toLocaleString("en-IN")} km`;

/** Return segment label from price */
export const getSegment = (price) => {
  if (price < 5)  return { label: "Budget",    color: "#4ade80", bg: "#0d2818" };
  if (price < 15) return { label: "Mid-range", color: "#facc15", bg: "#221c04" };
  return                  { label: "Premium",  color: "#e07b39", bg: "#1f0e02" };
};

/** Price confidence band ±0.31L */
export const getPriceRange = (price, margin = 0.31) => ({
  low:  Math.max(0, price - margin).toFixed(2),
  high: (price + margin).toFixed(2),
});
