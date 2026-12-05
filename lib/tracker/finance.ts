import type { Goal, Month } from "./data.ts"

export const netWorth = (m: Month) => m.bank + m.epf + m.stocks + m.other - m.loans

export const savingsRate = (m: Month) => (m.income > 0 ? (m.income - m.expenses) / m.income : null)

export const monthsBetween = (from: string, to: string) => {
  const [fromYear, fromMonth] = from.split("-").map(Number)
  const [toYear, toMonth] = to.split("-").map(Number)
  return (toYear - fromYear) * 12 + toMonth - fromMonth
}

// Monthly saving needed to reach the target, with growth at the expected return
export function goalPlan(goal: Goal, current: number, from: string) {
  const months = goal.date ? monthsBetween(from, goal.date) : 0
  const progress = goal.target > 0 ? Math.min(1, Math.max(0, current / goal.target)) : 0
  if (goal.target <= 0 || months <= 0) return { months, progress, monthly: null }
  const rate = (1 + goal.expectedReturn / 100) ** (1 / 12) - 1
  const growth = (1 + rate) ** months
  const gap = goal.target - current * growth
  const monthly = Math.max(0, rate === 0 ? gap / months : (gap * rate) / (growth - 1))
  return { months, progress, monthly }
}
