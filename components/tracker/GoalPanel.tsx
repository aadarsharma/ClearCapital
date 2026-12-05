"use client"

import { useState } from "react"
import Stat, { percent } from "@/components/tracker/Stat"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Finances } from "@/lib/tracker/data"
import { goalPlan, netWorth } from "@/lib/tracker/finance"
import { formatINR } from "@/lib/format"

export default function GoalPanel({ data, onChange }: { data: Finances; onChange: (next: Finances) => void }) {
  const [form, setForm] = useState({
    name: data.goal.name,
    target: String(data.goal.target || ""),
    date: data.goal.date,
    expectedReturn: String(data.goal.expectedReturn || ""),
  })
  const latest = data.months.at(-1)
  const current = latest ? netWorth(latest) : 0
  const plan = goalPlan(data.goal, current, latest?.month ?? new Date().toLocaleDateString("en-CA").slice(0, 7))
  const saved = latest ? latest.income - latest.expenses : null

  const fields = [
    { id: "name", label: "Goal", type: "text" },
    { id: "target", label: "Target amount (₹)", type: "number", min: 0 },
    { id: "date", label: "Reach it by", type: "month" },
    { id: "expectedReturn", label: "Expected return (% a year)", type: "number", min: 0, max: 30 },
  ] as const

  return (
    <div className="space-y-4">
      <Card className="rounded-xl p-5 shadow-md">
        <form
          className="grid gap-3 md:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault()
            onChange({ ...data, goal: { name: form.name, target: Number(form.target), date: form.date, expectedReturn: Number(form.expectedReturn) } })
          }}
        >
          {fields.map(({ id, label, ...props }) => (
            <div key={id} className="space-y-1.5">
              <Label htmlFor={id}>{label}</Label>
              <Input id={id} step="any" {...props} value={form[id]} onChange={(e) => setForm({ ...form, [id]: e.target.value })} />
            </div>
          ))}
          <div className="md:col-span-4">
            <Button type="submit" className="bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-700 dark:text-white">Save goal</Button>
          </div>
        </form>
      </Card>
      {data.goal.target > 0 && (
        <>
          <Card className="rounded-xl p-5 shadow-sm">
            <h2 className="text-lg font-semibold">{data.goal.name || "Your goal"}</h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{formatINR(current)} of {formatINR(data.goal.target)}, counting your whole net worth</p>
            <div className="mt-3 h-2 rounded-full bg-neutral-100 dark:bg-neutral-800">
              <div className="h-full rounded-full bg-series-1" style={{ width: `${plan.progress * 100}%` }} />
            </div>
          </Card>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Progress" value={percent(plan.progress)} />
            <Stat label="Months left" value={data.goal.date ? String(Math.max(0, plan.months)) : "–"} />
            <Stat label="Needed each month" value={plan.monthly === null ? "–" : formatINR(plan.monthly)} note={plan.monthly === null ? "Set a future date" : `At ${data.goal.expectedReturn}% a year`} />
            <Stat label="Saved last recorded month" value={saved === null ? "–" : formatINR(saved)} note={latest?.month} />
          </div>
        </>
      )}
    </div>
  )
}
