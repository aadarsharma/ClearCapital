import { readTable, toAmount, toDate } from "./csv.ts"
import type { Price, Trade } from "./data.ts"

const stockKey = (isin: string, symbol: string) => isin || symbol

export function parseTradebook(text: string): Trade[] {
  const rows = readTable(text, ["symbol", "trade_date", "trade_type", "quantity", "price", "trade_id"])
  return rows.map((get) => {
    const side = get("trade_type").toLowerCase()
    const quantity = toAmount(get("quantity"))
    const price = toAmount(get("price"))
    if ((side !== "buy" && side !== "sell") || !(quantity > 0) || !(price >= 0)) {
      throw new Error(`Unreadable trade for ${get("symbol")} on ${get("trade_date")}`)
    }
    const date = toDate(get("trade_date"))
    const id = [get("exchange"), date, get("trade_id"), get("order_id"), side].join("|")
    return { id, date, symbol: get("symbol"), isin: get("isin"), side, quantity, price }
  })
}

// Importing overlapping date ranges must not count a trade twice
export const mergeTrades = (existing: Trade[], added: Trade[]) =>
  [...new Map([...existing, ...added].map((t) => [t.id, t])).values()].sort((a, b) => a.date.localeCompare(b.date))

export function parseHoldings(text: string): Record<string, Price> {
  const rows = readTable(text, ["Symbol", "Previous Closing Price"])
  const prices: Record<string, Price> = {}
  for (const get of rows) {
    const price = toAmount(get("Previous Closing Price"))
    if (!get("Symbol") || !(price >= 0)) continue
    const quantity = toAmount(get("Quantity Available"))
    // Pledged shares are still owned but listed in separate columns
    const pledged = ["Quantity Pledged (Margin)", "Quantity Pledged (Loan)"].reduce((sum, name) => sum + (toAmount(get(name)) || 0), 0)
    prices[stockKey(get("ISIN"), get("Symbol"))] = {
      price,
      quantity: Number.isFinite(quantity) ? quantity + pledged : undefined,
    }
  }
  return prices
}

export function parseBenchmark(text: string): [string, number][] {
  return readTable(text, ["Date", "Close"])
    .map((get): [string, number] => [toDate(get("Date")), toAmount(get("Close"))])
    .filter(([, close]) => close > 0)
    .sort((a, b) => a[0].localeCompare(b[0]))
}

export interface Flow {
  date: string
  amount: number // negative when money goes in
}

const DAY = 86_400_000

// The yearly rate at which the dated cash flows net to zero
export function xirr(flows: Flow[]): number | null {
  if (!flows.some((f) => f.amount > 0) || !flows.some((f) => f.amount < 0)) return null
  const start = Math.min(...flows.map((f) => Date.parse(f.date)))
  const timed = flows.map((f) => ({ amount: f.amount, years: (Date.parse(f.date) - start) / DAY / 365 }))
  if (timed.every((f) => f.years === 0)) return null
  const value = (rate: number) => timed.reduce((sum, f) => sum + f.amount / (1 + rate) ** f.years, 0)
  let low = -0.9999
  let high = 100
  if (value(low) * value(high) > 0) return null
  for (let i = 0; i < 200; i++) {
    const middle = (low + high) / 2
    if (value(low) * value(middle) <= 0) high = middle
    else low = middle
  }
  return (low + high) / 2
}

export interface Position {
  key: string
  symbol: string
  quantity: number
  cost: number // of the shares still held, first in first out
  realised: number
  price: number | null
  value: number | null
}

export function summarise(trades: Trade[], prices: Record<string, Price>, asOf: string) {
  const books = new Map<string, { symbol: string; lots: { quantity: number; price: number }[]; realised: number; oversold: boolean }>()
  const ordered = [...trades].sort((a, b) => a.date.localeCompare(b.date))

  const days = new Map<string, { key: string; symbol: string; bought: number; paid: number; sold: number; received: number }>()
  for (const trade of ordered) {
    const key = stockKey(trade.isin, trade.symbol)
    const id = `${trade.date}|${key}`
    const day = days.get(id) ?? { key, symbol: trade.symbol, bought: 0, paid: 0, sold: 0, received: 0 }
    days.set(id, day)
    if (trade.side === "buy") {
      day.bought += trade.quantity
      day.paid += trade.quantity * trade.price
    } else {
      day.sold += trade.quantity
      day.received += trade.quantity * trade.price
    }
  }

  // As Zerodha does, a day's buys and sells of a stock are matched with each other
  // first. Only what is left over adds to holdings or sells the oldest shares.
  for (const day of days.values()) {
    const book = books.get(day.key) ?? { symbol: day.symbol, lots: [], realised: 0, oversold: false }
    books.set(day.key, book)
    const buyPrice = day.bought ? day.paid / day.bought : 0
    const sellPrice = day.sold ? day.received / day.sold : 0
    const intraday = Math.min(day.bought, day.sold)
    book.realised += intraday * (sellPrice - buyPrice)
    if (day.bought - intraday > 1e-9) book.lots.push({ quantity: day.bought - intraday, price: buyPrice })
    let left = day.sold - intraday
    while (left > 1e-9 && book.lots.length) {
      const lot = book.lots[0]
      const sold = Math.min(left, lot.quantity)
      book.realised += sold * (sellPrice - lot.price)
      lot.quantity -= sold
      left -= sold
      if (lot.quantity <= 1e-9) book.lots.shift()
    }
    if (left > 1e-9) book.oversold = true
  }

  const warnings: string[] = []
  const positions: Position[] = [...books].map(([key, book]) => {
    const quantity = book.lots.reduce((sum, lot) => sum + lot.quantity, 0)
    const quote = prices[key] ?? prices[book.symbol]
    if (book.oversold) warnings.push(`${book.symbol}: more sold than bought. Import earlier tradebooks.`)
    if (quantity > 0 && !quote) warnings.push(`${book.symbol}: no current price. Import a holdings file or enter one.`)
    if (quote?.quantity !== undefined && Math.abs(quote.quantity - quantity) > 1e-6) {
      warnings.push(`${book.symbol}: trades give ${quantity} shares but holdings show ${quote.quantity}. Check for a split, bonus, transfer or missing tradebook.`)
    }
    return {
      key,
      symbol: book.symbol,
      quantity,
      cost: book.lots.reduce((sum, lot) => sum + lot.quantity * lot.price, 0),
      realised: book.realised,
      price: quote?.price ?? null,
      value: quantity === 0 ? 0 : quote ? quantity * quote.price : null,
    }
  })

  const priced = positions.every((p) => p.value !== null)
  const value = positions.reduce((sum, p) => sum + (p.value ?? 0), 0)
  const flows: Flow[] = ordered.map((t) => ({ date: t.date, amount: (t.side === "buy" ? -1 : 1) * t.quantity * t.price }))
  // A return worked out from incomplete records would mislead, so none is shown
  const complete = priced && warnings.length === 0 && !!asOf

  return {
    positions: positions.sort((a, b) => (b.value ?? 0) - (a.value ?? 0)),
    warnings,
    priced,
    value,
    cost: positions.reduce((sum, p) => sum + p.cost, 0),
    realised: positions.reduce((sum, p) => sum + p.realised, 0),
    flows,
    xirr: complete ? xirr([...flows, { date: asOf, amount: value }]) : null,
  }
}

// The return had the same money moved in and out of the index on the same days
export function benchmarkXirr(flows: Flow[], index: [string, number][], asOf: string) {
  const closeOn = (date: string) => {
    const found = index.findLast(([day]) => day <= date)
    // A close more than ten days old means the file does not cover this date
    return found && Date.parse(date) - Date.parse(found[0]) <= 10 * DAY ? found[1] : null
  }
  let units = 0
  for (const flow of flows) {
    const close = closeOn(flow.date)
    if (!close) return null
    units -= flow.amount / close
  }
  const latest = closeOn(asOf)
  return latest && units >= 0 ? xirr([...flows, { date: asOf, amount: units * latest }]) : null
}
