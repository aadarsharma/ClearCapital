import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatINR } from "@/lib/format"
import type { YearlyResult } from "@/lib/projections"

// Optional columns are hidden when they add nothing, such as with no tax set
const COLUMNS: { label: string; key: keyof YearlyResult; differsFrom?: keyof YearlyResult | 0 }[] = [
  { label: "Contributed", key: "annualContribution" },
  { label: "Rent", key: "rentalIncome", differsFrom: 0 },
  { label: "Tax on rent", key: "rentalTax", differsFrom: 0 },
  { label: "Real estate value", key: "realEstateValueWithAppreciation" },
  { label: "Real estate sale tax", key: "realEstateTax", differsFrom: 0 },
  { label: "Real estate after tax if sold", key: "realEstateAfterTaxValue", differsFrom: "realEstateValueWithAppreciation" },
  { label: "Real estate in today's money", key: "inflationAdjustedRealEstateValue" },
  { label: "Fund before withdrawal", key: "mutualFundValueAfterCAGR" },
  { label: "Withdrawal", key: "inflationAdjustedAnnualWithdrawal" },
  { label: "Fund sale tax", key: "mutualFundTax", differsFrom: 0 },
  { label: "Fund balance", key: "mutualFundValueAfterWithdrawal" },
  { label: "Fund after tax if sold", key: "mutualFundAfterTaxValue", differsFrom: "mutualFundValueAfterWithdrawal" },
  { label: "Balance in today's money", key: "inflationAdjustedMutualFundValueAfterWithdrawal" },
]

// Under half a rupee would display as ₹0
function Shortfall({ amount }: { amount: number }) {
  if (amount < 0.5) return null
  return <div className="text-xs font-medium text-red-600 dark:text-red-400">Short by {formatINR(amount)}</div>
}

export default function ResultsTable({ results }: { results: YearlyResult[] }) {
  const columns = COLUMNS.filter(
    ({ key, differsFrom }) =>
      differsFrom === undefined ||
      results.some((row) => Math.abs(row[key] - (differsFrom === 0 ? 0 : row[differsFrom])) >= 0.5)
  )

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-900">
          <TableHead className="sticky left-0 bg-neutral-50 dark:bg-neutral-900 px-3">Year</TableHead>
          {columns.map((column) => (
            <TableHead key={column.key} className="px-3 text-right">{column.label}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {results.map((row) => (
          <TableRow key={row.year} className="group even:bg-neutral-50 even:dark:bg-neutral-900">
            <TableCell className="sticky left-0 bg-white px-3 py-2.5 font-medium group-even:bg-neutral-50 dark:bg-neutral-950 group-even:dark:bg-neutral-900">{row.year}</TableCell>
            {columns.map((column) => (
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
