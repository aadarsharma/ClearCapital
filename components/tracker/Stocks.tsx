"use client"

import { useState } from "react"
import Stat, { percent } from "@/components/tracker/Stat"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Finances } from "@/lib/tracker/data"
import { formatINR } from "@/lib/format"
import { benchmarkXirr, mergeTrades, parseBenchmark, parseHoldings, parseTradebook, summarise } from "@/lib/tracker/portfolio"

const today = () => new Date().toLocaleDateString("en-CA")

export default function Stocks({ data, onChange }: { data: Finances; onChange: (next: Finances) => void }) {
  const [message, setMessage] = useState("")
  const result = summarise(data.trades, data.prices, data.pricesAsOf)
  const index = benchmarkXirr(result.flows, data.benchmark, data.pricesAsOf)

  const importers: { id: string; label: string; hint: string; multiple?: boolean; apply: (texts: string[]) => [Finances, string] }[] = [
    {
      id: "tradebook",
      label: "Tradebook CSV",
      hint: "Console equity tradebook. Add every year since your first trade.",
      multiple: true,
      apply: (texts) => {
        const trades = mergeTrades(data.trades, texts.flatMap(parseTradebook))
        return [{ ...data, trades }, `${trades.length - data.trades.length} new trades added`]
      },
    },
    {
      id: "holdings",
      label: "Holdings CSV",
      hint: "Console holdings saved as CSV, for current prices.",
      apply: ([text]) => {
        const prices = parseHoldings(text)
        return [{ ...data, prices, pricesAsOf: data.pricesAsOf || today() }, `${Object.keys(prices).length} prices read. Check the price date below.`]
      },
    },
    {
      id: "benchmark",
      label: "Index CSV (optional)",
      hint: "Date and Close columns, such as Nifty 50 history.",
      apply: ([text]) => {
        const benchmark = parseBenchmark(text)
        return [{ ...data, benchmark }, `${benchmark.length} index closes read`]
      },
    },
  ]

  const read = async (input: HTMLInputElement, apply: (texts: string[]) => [Finances, string]) => {
    try {
      const texts = await Promise.all([...(input.files ?? [])].map((file) => file.text()))
      if (!texts.length) return
      const [next, done] = apply(texts)
      onChange(next)
      setMessage(done)
    } catch (error) {
      setMessage((error as Error).message)
    } finally {
      input.value = ""
    }
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-4 rounded-xl p-5 shadow-md">
        <div className="grid gap-4 md:grid-cols-3">
          {importers.map((item) => (
            <div key={item.id} className="space-y-1.5">
              <Label htmlFor={item.id}>{item.label}</Label>
              <Input id={item.id} type="file" accept=".csv" multiple={item.multiple} onChange={(e) => read(e.target, item.apply)} />
              <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.hint}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Label htmlFor="asOf">Prices as of</Label>
          <Input id="asOf" type="date" className="w-44" value={data.pricesAsOf} onChange={(e) => onChange({ ...data, pricesAsOf: e.target.value })} />
          <span role="status" className="text-sm text-neutral-600 dark:text-neutral-300">{message}</span>
        </div>
      </Card>
      {data.trades.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Current value" value={result.priced ? formatINR(result.value) : "–"} note={`Cost of shares held ${formatINR(result.cost)}`} />
            <Stat label="Unrealised gain" value={result.priced ? formatINR(result.value - result.cost) : "–"} note={`Realised ${formatINR(result.realised)}`} />
            <Stat label="Your return (XIRR)" value={percent(result.xirr)} note="Before charges, taxes and dividends" />
            <Stat label="Index return, same dates" value={percent(result.xirr === null ? null : index)} note={data.benchmark.length ? (index === null ? "The file doesn't cover every date" : "From your index file") : "Import an index file"} />
          </div>
          {result.warnings.length > 0 && (
            <ul role="alert" className="space-y-1 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
              {result.warnings.map((warning) => <li key={warning}>{warning}</li>)}
            </ul>
          )}
          <Card className="rounded-xl p-3 shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  {["Stock", "Shares", "Average cost", "Price (₹)", "Value", "Unrealised", "Realised"].map((label) => <TableHead key={label} className="px-3">{label}</TableHead>)}
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.positions.map((p) => (
                  <TableRow key={p.key}>
                    <TableCell className="px-3 font-medium">{p.symbol}</TableCell>
                    <TableCell className="px-3 tabular-nums">{p.quantity}</TableCell>
                    <TableCell className="px-3 tabular-nums">{p.quantity ? formatINR(p.cost / p.quantity) : "–"}</TableCell>
                    <TableCell className="px-3">
                      {p.quantity ? (
                        <Input
                          key={`${p.key}-${p.price}`}
                          aria-label={`Price of ${p.symbol}`}
                          type="number" min={0} step="any" className="h-8 w-28"
                          defaultValue={p.price ?? ""}
                          onBlur={(e) => {
                            const price = Number(e.target.value)
                            if (e.target.value === "" || price < 0 || price === p.price) return
                            onChange({ ...data, prices: { ...data.prices, [p.key]: { ...data.prices[p.key], price } }, pricesAsOf: data.pricesAsOf || today() })
                          }}
                        />
                      ) : "–"}
                    </TableCell>
                    <TableCell className="px-3 tabular-nums">{p.value === null ? "–" : formatINR(p.value)}</TableCell>
                    <TableCell className="px-3 tabular-nums">{p.value === null || !p.quantity ? "–" : formatINR(p.value - p.cost)}</TableCell>
                    <TableCell className="px-3 tabular-nums">{formatINR(p.realised)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <Button variant="ghost" size="sm" onClick={() => confirm("Remove all imported trades and prices?") && onChange({ ...data, trades: [], prices: {}, pricesAsOf: "" })}>Remove all trades</Button>
        </>
      )}
    </div>
  )
}
