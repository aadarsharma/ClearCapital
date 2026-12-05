export interface Trade {
  id: string
  date: string // yyyy-mm-dd
  symbol: string
  isin: string
  side: "buy" | "sell"
  quantity: number
  price: number
}

export interface Month {
  month: string // yyyy-mm
  income: number // salary in hand, bonus and other income
  expenses: number
  bank: number // balances at month end
  epf: number
  stocks: number
  other: number
  loans: number
}

export interface Price {
  price: number
  // Quantity in the holdings file, used to spot gaps in the tradebook
  quantity?: number
}

export interface Goal {
  name: string
  target: number
  date: string // yyyy-mm
  expectedReturn: number // percent a year
}

export interface Finances {
  months: Month[]
  trades: Trade[]
  prices: Record<string, Price> // keyed by ISIN, or symbol without one
  pricesAsOf: string
  benchmark: [string, number][] // date and index close
  goal: Goal
}

export const EMPTY: Finances = {
  months: [],
  trades: [],
  prices: {},
  pricesAsOf: "",
  benchmark: [],
  goal: { name: "", target: 0, date: "", expectedReturn: 0 },
}

export const isFinances = (value: unknown): value is Finances => {
  const v = value as Finances
  return (
    !!v &&
    Array.isArray(v.months) &&
    Array.isArray(v.trades) &&
    Array.isArray(v.benchmark) &&
    typeof v.prices === "object" &&
    typeof v.goal === "object"
  )
}
