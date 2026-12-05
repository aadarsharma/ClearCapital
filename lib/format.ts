const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

export const formatINR = (value: number) => rupees.format(value)

// Short axis labels in thousands, lakhs and crores
export function formatINRCompact(value: number) {
  const size = Math.abs(value)
  const [divisor, suffix] =
    size >= 1e7 ? [1e7, "Cr"] : size >= 1e5 ? [1e5, "L"] : size >= 1e3 ? [1e3, "K"] : [1, ""]
  return `₹${Number((value / divisor).toFixed(1)).toLocaleString("en-IN")}${suffix}`
}
