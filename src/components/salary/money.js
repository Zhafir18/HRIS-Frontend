/** Rupiah; cents only show when there are any, like in the PDF. */
export const formatCurrency = (amount) => {
  const digits = Math.round(Number(amount) * 100) % 100 ? 2 : 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
};
