import type { Finances, Month, Trade } from "./data.ts"

const month = (i: number): Month => ({
  month: `2026-${String(i + 1).padStart(2, "0")}`,
  income: i === 2 ? 135000 : 85000,
  expenses: 46000 + (i % 3) * 3500,
  bank: 120000 + i * 14000,
  epf: 210000 + i * 10800,
  stocks: 95000 + i * 17500,
  other: 50000,
  loans: Math.max(0, 180000 - i * 9000),
})

const trade = (id: number, date: string, symbol: string, side: "buy" | "sell", quantity: number, price: number): Trade =>
  ({ id: `sample-${id}`, date, symbol, isin: "", side, quantity, price })

// Made-up companies and figures
export const SAMPLE: Finances = {
  months: Array.from({ length: 11 }, (_, i) => month(i)),
  trades: [
    trade(1, "2025-06-10", "SAMPLEBANK", "buy", 60, 820),
    trade(2, "2025-11-04", "SAMPLETECH", "buy", 40, 1450),
    trade(3, "2026-02-17", "SAMPLEAUTO", "buy", 25, 2100),
    trade(4, "2026-07-08", "SAMPLEBANK", "sell", 20, 940),
    trade(5, "2026-09-22", "SAMPLETECH", "buy", 15, 1380),
  ],
  prices: { SAMPLEBANK: { price: 1010 }, SAMPLETECH: { price: 1625 }, SAMPLEAUTO: { price: 1980 } },
  pricesAsOf: "2026-12-04",
  benchmark: [],
  goal: { name: "Emergency fund and house deposit", target: 1500000, date: "2029-12", expectedReturn: 8 },
}
