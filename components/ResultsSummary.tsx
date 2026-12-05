import { Card } from "@/components/ui/card"
import { formatINR } from "@/lib/format"
import type { ProjectionInput, YearlyResult } from "@/lib/projections"

interface ResultsSummaryProps {
  input: ProjectionInput
  results: YearlyResult[]
}

export default function ResultsSummary({ input, results }: ResultsSummaryProps) {
  const last = results[results.length - 1]
  const total = (key: "annualContribution" | "rentalIncome" | "rentalTax" | "realEstateTax" | "mutualFundTax") =>
    results.reduce((sum, r) => sum + r[key], 0)
  const withdrawn = results.reduce(
    (sum, r) => sum + r.inflationAdjustedAnnualWithdrawal - r.withdrawalShortfall,
    0
  )
  const fundShort = results.find((r) => r.withdrawalShortfall >= 0.5)
  const propertyShort = results.find((r) => r.realEstateWithdrawalShortfall >= 0.5)
  const warnings = [
    fundShort && `The mutual fund can't cover the full withdrawal from year ${fundShort.year}.`,
    propertyShort && `Real estate can't cover the full withdrawal from year ${propertyShort.year}.`,
  ].filter(Boolean)

  const investments = [
    {
      label: "Real estate",
      dot: "bg-series-1",
      bar: "bg-series-1",
      value: last.realEstateValueWithAppreciation,
      afterTax: last.realEstateAfterTaxValue,
    },
    {
      label: "Mutual fund",
      dot: "bg-series-2",
      bar: "bg-series-2",
      value: last.mutualFundValueAfterWithdrawal,
      afterTax: last.mutualFundAfterTaxValue,
    },
  ]
  const largest = Math.max(...investments.map((i) => i.afterTax), 1)
  const lead = last.realEstateAfterTaxValue - last.mutualFundAfterTaxValue
  const verdict =
    Math.abs(lead) < 0.5
      ? "Both end level"
      : `${lead > 0 ? "Real estate" : "Mutual fund"} ends ${formatINR(Math.abs(lead))} ahead`
  const uneven = input.withdrawal > 0 && !input.withdrawFromRealEstate

  const stats = [
    { label: "Invested in each", value: total("annualContribution") + last.principal },
    { label: "Withdrawn from fund", value: withdrawn },
    { label: "Rent received", value: total("rentalIncome"), note: `${formatINR(total("rentalTax"))} tax` },
    { label: "Tax on withdrawals", value: total("mutualFundTax") + total("realEstateTax") },
  ].filter((stat, index) => index === 0 || stat.value >= 0.5)

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden rounded-xl shadow-md">
        <div className="border-b p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            After {last.year} years, if sold and taxed
          </p>
          <h2 className="mt-1 text-balance text-2xl font-semibold tracking-tight">{verdict}</h2>
          {uneven && (
            <p className="mt-1 text-sm text-amber-700 dark:text-amber-400">
              Not like for like: only the mutual fund pays withdrawals.
            </p>
          )}
        </div>
        <div className="grid divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {investments.map((item) => (
            <div key={item.label} className="p-5">
              <div className="flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-300">
                <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                {item.label}
              </div>
              <div className="mt-2 break-words text-3xl font-semibold tracking-tight">{formatINR(item.afterTax)}</div>
              <div className="mt-3 h-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800">
                <div className={`h-full rounded-full ${item.bar}`} style={{ width: `${(item.afterTax / largest) * 100}%` }} />
              </div>
              <dl className="mt-3 space-y-1 text-xs text-neutral-500 dark:text-neutral-400">
                <div className="flex justify-between gap-2">
                  <dt>Before sale tax</dt>
                  <dd className="tabular-nums text-neutral-900 dark:text-neutral-100">{formatINR(item.value)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>After tax, in today&apos;s money</dt>
                  <dd className="tabular-nums text-neutral-900 dark:text-neutral-100">{formatINR(item.afterTax / last.inflationFactor)}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </Card>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="rounded-xl p-4">
            <div className="text-xs text-neutral-500 dark:text-neutral-400">{stat.label}</div>
            <div className="mt-1 break-words text-lg font-semibold tracking-tight">{formatINR(stat.value)}</div>
            {stat.note && <div className="text-xs text-neutral-500 dark:text-neutral-400">{stat.note}</div>}
          </Card>
        ))}
      </div>
      {warnings.map((warning) => (
        <p key={String(warning)} role="alert" className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/50 px-4 py-3 text-sm text-red-800 dark:text-red-300">
          ⚠ {warning}
        </p>
      ))}
    </div>
  )
}
