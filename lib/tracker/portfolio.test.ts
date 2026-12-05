import { test } from "node:test"
import assert from "node:assert/strict"
import { parseCSV, toDate } from "./csv.ts"
import type { Price } from "./data.ts"
import { goalPlan } from "./finance.ts"
import { benchmarkXirr, mergeTrades, parseHoldings, parseTradebook, summarise, xirr } from "./portfolio.ts"

const close = (actual: number | null, expected: number, within = 1e-6) =>
  assert.ok(actual !== null && Math.abs(actual - expected) < within, `${actual} != ${expected}`)

const HEADER = "symbol,isin,trade_date,exchange,segment,series,trade_type,auction,quantity,price,trade_id,order_id,order_execution_time"
const row = (date: string, side: string, quantity: number, price: number, id: number) =>
  `ABC,INE000A01010,${date},NSE,EQ,EQ,${side},false,${quantity},${price},${id},${id},${date}T10:00:00`
const book = [HEADER, row("2025-01-01", "buy", 10, 100, 1), row("2025-06-01", "buy", 10, 200, 2), row("2025-09-01", "sell", 15, 300, 3)].join("\n")

test("reads quoted fields and common date formats", () => {
  assert.deepEqual(parseCSV('a,"1,000","say ""hi"""\r\n'), [["a", "1,000", 'say "hi"']])
  for (const text of ["2026-04-30", "30-04-2026", "30 Apr 2026"]) assert.equal(toDate(text), "2026-04-30")
  assert.throws(() => toDate("31-02-2026"))
})

test("overlapping tradebooks are not counted twice", () => {
  const trades = parseTradebook(book)
  assert.equal(mergeTrades(trades, trades).length, 3)
})

test("sales use the oldest shares first", () => {
  const { positions, realised } = summarise(parseTradebook(book), { INE000A01010: { price: 250 } }, "2026-01-01")
  assert.equal(positions[0].quantity, 5)
  assert.equal(positions[0].cost, 1000)
  assert.equal(positions[0].value, 1250)
  assert.equal(realised, 10 * 200 + 5 * 100)
})

test("same-day trades are matched with each other before older shares", () => {
  const trades = parseTradebook([HEADER, row("2025-01-01", "buy", 10, 100, 1), row("2025-02-01", "sell", 10, 150, 2), row("2025-02-01", "buy", 12, 160, 3)].join("\n"))
  const { positions, realised } = summarise(trades, {}, "2026-01-01")
  assert.equal(realised, -100)
  assert.equal(positions[0].quantity, 12)
  assert.equal(positions[0].cost, 10 * 100 + 2 * 160)
})

test("XIRR matches a one year gain", () => {
  close(xirr([{ date: "2025-01-01", amount: -100 }, { date: "2026-01-01", amount: 110 }]), 0.1)
  assert.equal(xirr([{ date: "2025-01-01", amount: -100 }]), null)
})

test("incomplete records show a warning and no return", () => {
  const trades = parseTradebook(book)
  const cases: Record<string, Price>[] = [{}, { INE000A01010: { price: 250, quantity: 10 } }]
  for (const prices of cases) {
    const result = summarise(trades, prices, "2026-01-01")
    assert.equal(result.xirr, null)
    assert.equal(result.warnings.length, 1)
  }
  assert.match(summarise(trades.slice(2), {}, "2026-01-01").warnings[0], /more sold than bought/)
})

test("reads holdings below title rows, counting pledged shares", () => {
  const text = 'Holdings statement\n\nSymbol,ISIN,Quantity Available,Quantity Pledged (Margin),Previous Closing Price\nABC,INE000A01010,3,2,"1,250.5"'
  assert.deepEqual(parseHoldings(text), { INE000A01010: { price: 1250.5, quantity: 5 } })
  assert.throws(() => parseHoldings("a,b\n1,2"), /needs the columns/)
})

test("benchmark uses the same cash flows and needs full coverage", () => {
  const flows = [{ date: "2025-01-01", amount: -1000 }]
  close(benchmarkXirr(flows, [["2025-01-01", 100], ["2026-01-01", 120]], "2026-01-01"), 0.2)
  assert.equal(benchmarkXirr(flows, [["2026-01-01", 120]], "2026-01-01"), null)
})

test("goal plan gives the monthly saving needed", () => {
  const plan = goalPlan({ name: "x", target: 1200, date: "2027-01", expectedReturn: 0 }, 0, "2026-01")
  close(plan.monthly, 100)
  assert.equal(goalPlan({ name: "x", target: 100, date: "2027-01", expectedReturn: 0 }, 500, "2026-01").monthly, 0)
})
