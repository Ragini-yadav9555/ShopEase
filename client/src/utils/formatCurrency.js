/**
 * Format a number as Indian Rupees
 * @param {number} amount
 * @returns {string} e.g. "₹1,23,456"
 */
export const formatINR = (amount = 0) =>
  `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 0 })}`;

/**
 * Format a date string for display
 * @param {string} dateStr
 * @returns {string} e.g. "20 Jun 2026"
 */
export const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
