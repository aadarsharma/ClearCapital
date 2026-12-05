"use client"

import { useState } from "react"
import { percent } from "@/components/tracker/Stat"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Finances, Month } from "@/lib/tracker/data"
import { netWorth, savingsRate } from "@/lib/tracker/finance"
import { formatINR } from "@/lib/format"
import { summarise } from "@/lib/tracker/portfolio"

const FIELDS: [Exclude<keyof Month, "month">, string][] = [
  ["income", "Income received"],
  ["expenses", "Total spent"],
  ["bank", "Bank balance"],
  ["epf", "EPF balance"],
  ["stocks", "Stocks value"],
  ["other", "Other savings"],
  ["loans", "Loans owed"],
]

export default function Months({ data, onChange }: { data: Finances; onChange: (next: Finances) => void }) {
  const [form, setForm] = useState<Record<string, string>>({})

  const edit = (m: Month) => setForm(Object.fromEntries(Object.entries(m).map(([key, value]) => [key, String(value)])))

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const entry = { month: form.month } as Month
    for (const [key] of FIELDS) entry[key] = Number(form[key] || 0)
    const months = [...data.months.filter((m) => m.month !== entry.month), entry].sort((a, b) => a.month.localeCompare(b.month))
    onChange({ ...data, months })
    setForm({})
  }

  const stocks = summarise(data.trades, data.prices, data.pricesAsOf)

  return (
    <div className="space-y-4">
      <Card className="rounded-xl p-5 shadow-md">
        <form onSubmit={submit} className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="month">Month</Label>
            <Input id="month" type="month" required value={form.month ?? ""} onChange={(e) => setForm({ ...form, month: e.target.value })} />
          </div>
          {FIELDS.map(([key, label]) => (
            <div key={key} className="space-y-1.5">
              <Label htmlFor={key}>{label} (₹)</Label>
              <Input id={key} type="number" min={0} step="any" value={form[key] ?? ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
          <div className="col-span-2 flex flex-wrap items-center gap-2 md:col-span-4">
            <Button type="submit" className="bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-700 dark:text-white">Save month</Button>
            {data.trades.length > 0 && stocks.priced && (
              <Button type="button" variant="outline" onClick={() => setForm({ ...form, stocks: String(Math.round(stocks.value)) })}>Use current stocks value</Button>
            )}
            <span className="text-xs text-neutral-500 dark:text-neutral-400">Balances are as at month end. Saving an existing month replaces it.</span>
          </div>
        </form>
      </Card>
      {data.months.length > 0 && (
        <Card className="rounded-xl p-3 shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                {["Month", "Income", "Spent", "Savings rate", "Net worth", ""].map((label) => <TableHead key={label} className="px-3">{label}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...data.months].reverse().map((m) => (
                <TableRow key={m.month}>
                  <TableCell className="px-3 font-medium">{m.month}</TableCell>
                  <TableCell className="px-3 tabular-nums">{formatINR(m.income)}</TableCell>
                  <TableCell className="px-3 tabular-nums">{formatINR(m.expenses)}</TableCell>
                  <TableCell className="px-3 tabular-nums">{percent(savingsRate(m))}</TableCell>
                  <TableCell className="px-3 tabular-nums">{formatINR(netWorth(m))}</TableCell>
                  <TableCell className="whitespace-nowrap px-3 text-right">
                    <Button variant="ghost" size="sm" onClick={() => edit(m)}>Edit</Button>
                    <Button variant="ghost" size="sm" onClick={() => confirm(`Delete ${m.month}?`) && onChange({ ...data, months: data.months.filter((x) => x.month !== m.month) })}>Delete</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  )
}
