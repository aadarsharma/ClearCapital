import { Card } from "@/components/ui/card"
import { formatINR } from "@/lib/format"
import type { YearlyResult } from "@/lib/projections"

export default function ResultsSummary({ results }: { results: YearlyResult[] }) {
  const last = results[results.length - 1]
  const contributed = results.reduce((sum, r) => sum + r.annualContribution, last.principal)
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

  const stats = [
    { label: "Real estate value", value: last.realEstateValueWithAppreciation, color: "bg-series-1", note: `${formatINR(last.inflationAdjustedRealEstateValue)} in today's money` },
    {
      label: "Mutual fund balance",
      value: last.mutualFundValueAfterWithdrawal,
      color: "bg-series-2",
      note: `${formatINR(last.inflationAdjustedMutualFundValueAfterWithdrawal)} in today's money`,
    },
    { label: "Total invested", value: contributed, note: "Principal and contributions, in each" },
    { label: "Withdrawn from mutual fund", value: withdrawn, note: `Over ${last.year} years` },
  ]

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-4">
            <div className="flex items-center gap-2 text-sm text-neutral-500">
              {stat.color && <span className={`h-2.5 w-2.5 rounded-full ${stat.color}`} />}
              {stat.label}
            </div>
            <div className="mt-1 break-words text-2xl font-semibold tracking-tight">
              {formatINR(stat.value)}
            </div>
            <div className="mt-1 text-xs text-neutral-500">{stat.note}</div>
          </Card>
        ))}
      </div>
      {warnings.map((warning) => (
        <p key={String(warning)} role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          ⚠ {warning}
        </p>
      ))}
    </div>
  )
}
