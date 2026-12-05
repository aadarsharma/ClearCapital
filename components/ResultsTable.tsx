import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatINR } from "@/lib/format"
import type { YearlyResult } from "@/lib/projections"

interface ResultsTableProps {
  results: YearlyResult[]
}

export default function ResultsTable({ results }: ResultsTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Year</TableHead>
            <TableHead>Principal (₹)</TableHead>
            <TableHead>Real Estate Value (With Appreciation) (₹)</TableHead>
            <TableHead>Mutual Fund Value (After CAGR) (₹)</TableHead>
            <TableHead>Annual Withdrawal (Inflation-Adjusted) (₹)</TableHead>
            <TableHead>Mutual Fund Value After Withdrawal (₹)</TableHead>
            <TableHead>Inflation-Adjusted Mutual Fund Value After Withdrawal (₹)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.map((row) => (
            <TableRow key={row.year}>
              <TableCell>{row.year}</TableCell>
              <TableCell>{formatINR(row.principal)}</TableCell>
              <TableCell>{formatINR(row.realEstateValueWithAppreciation)}</TableCell>
              <TableCell>{formatINR(row.mutualFundValueAfterCAGR)}</TableCell>
              <TableCell>
                {formatINR(row.inflationAdjustedAnnualWithdrawal)}
                {/* Under half a rupee would display as ₹0 */}
                {row.withdrawalShortfall >= 0.5 && (
                  <div className="text-xs font-medium text-red-600">
                    Short by {formatINR(row.withdrawalShortfall)}
                  </div>
                )}
              </TableCell>
              <TableCell>{formatINR(row.mutualFundValueAfterWithdrawal)}</TableCell>
              <TableCell>{formatINR(row.inflationAdjustedMutualFundValueAfterWithdrawal)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
