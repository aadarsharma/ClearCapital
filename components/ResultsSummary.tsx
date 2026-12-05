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
  const firstShort = results.find((r) => r.withdrawalShortfall >= 0.5)

  const stats = [
    { label: "Real estate value", value: last.realEstateValueWithAppreciation, color: "bg-series-1", note: `After ${last.year} years` },
    {
      label: "Mutual fund balance",
      value: last.mutualFundValueAfterWithdrawal,
      color: "bg-series-2",
      note: `${formatINR(last.inflationAdjustedMutualFundValueAfterWithdrawal)} in today's money`,
    },
    { label: "Total invested", value: contributed, note: "Principal and contributions, in each" },
    { label: "Total withdrawn", value: withdrawn, note: "From the mutual fund" },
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
      {firstShort && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          ⚠ The mutual fund can&apos;t cover the full withdrawal from year {firstShort.year}.
        </p>
      )}
    </div>
  )
}
