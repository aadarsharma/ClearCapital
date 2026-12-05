import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatINR } from "@/lib/format"
import type { YearlyResult } from "@/lib/projections"

const COLUMNS: { label: string; key: keyof YearlyResult }[] = [
  { label: "Contributed", key: "annualContribution" },
  { label: "Real estate value", key: "realEstateValueWithAppreciation" },
  { label: "Real estate in today's money", key: "inflationAdjustedRealEstateValue" },
  { label: "Fund before withdrawal", key: "mutualFundValueAfterCAGR" },
  { label: "Withdrawal", key: "inflationAdjustedAnnualWithdrawal" },
  { label: "Fund balance", key: "mutualFundValueAfterWithdrawal" },
  { label: "Balance in today's money", key: "inflationAdjustedMutualFundValueAfterWithdrawal" },
]

// Under half a rupee would display as ₹0
function Shortfall({ amount }: { amount: number }) {
  if (amount < 0.5) return null
  return <div className="text-xs font-medium text-red-600">Short by {formatINR(amount)}</div>
}

export default function ResultsTable({ results }: { results: YearlyResult[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="px-3">Year</TableHead>
          {COLUMNS.map((column) => (
            <TableHead key={column.key} className="px-3 text-right">{column.label}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {results.map((row) => (
          <TableRow key={row.year}>
            <TableCell className="px-3 py-2.5 font-medium">{row.year}</TableCell>
            {COLUMNS.map((column) => (
              <TableCell key={column.key} className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums">
                {formatINR(row[column.key])}
                <Shortfall
                  amount={
                    column.key === "inflationAdjustedAnnualWithdrawal"
                      ? row.withdrawalShortfall
                      : column.key === "realEstateValueWithAppreciation"
                        ? row.realEstateWithdrawalShortfall
                        : 0
                  }
                />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
