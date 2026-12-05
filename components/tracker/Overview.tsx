import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import Stat, { percent } from "@/components/tracker/Stat"
import { Card } from "@/components/ui/card"
import type { Finances } from "@/lib/tracker/data"
import { netWorth, savingsRate } from "@/lib/tracker/finance"
import { formatINR, formatINRCompact } from "@/lib/format"
import { summarise } from "@/lib/tracker/portfolio"

export default function Overview({ data }: { data: Finances }) {
  const latest = data.months.at(-1)
  const previous = data.months.at(-2)
  const stocks = summarise(data.trades, data.prices, data.pricesAsOf)

  if (!latest && !data.trades.length) {
    return (
      <Card className="rounded-xl p-8 text-center shadow-md">
        <h2 className="text-lg font-semibold">Nothing recorded yet</h2>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">Add a month, import your tradebook, or view the sample data.</p>
      </Card>
    )
  }

  const change = latest && previous ? netWorth(latest) - netWorth(previous) : null
  const chart = data.months.map((m) => ({ month: m.month, worth: netWorth(m) }))

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Net worth" value={latest ? formatINR(netWorth(latest)) : "–"} note={change === null ? latest?.month : `${change >= 0 ? "+" : "−"}${formatINR(Math.abs(change))} on the month before`} />
        <Stat label="Savings rate" value={percent(latest ? savingsRate(latest) : null)} note={latest?.month} />
        <Stat label="Stocks value" value={data.trades.length && stocks.priced ? formatINR(stocks.value) : "–"} note={data.pricesAsOf && `Prices as of ${data.pricesAsOf}`} />
        <Stat label="Stocks return (XIRR)" value={percent(stocks.xirr)} note={stocks.warnings.length ? "See the Stocks tab" : "Yearly, on your trade dates"} />
      </div>
      {chart.length > 0 && (
        <Card className="rounded-xl p-4 shadow-sm sm:p-5">
          <h2 className="mb-3 text-sm font-semibold">Net worth by month</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: "var(--chart-text)", fontSize: 12 }} stroke="var(--chart-axis)" tickLine={false} />
                <YAxis width={64} tick={{ fill: "var(--chart-text)", fontSize: 12 }} tickFormatter={formatINRCompact} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value: number) => [formatINR(value), "Net worth"]} contentStyle={{ background: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: 8 }} />
                <Area type="monotone" dataKey="worth" stroke="var(--series-1)" strokeWidth={2.5} fill="var(--series-1)" fillOpacity={0.08} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}
    </div>
  )
}
