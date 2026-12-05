import type { YearlyResult } from "./projections.ts"

const COLUMNS: [string, keyof YearlyResult][] = [
  ["Year", "year"],
  ["Contributed", "annualContribution"],
  ["Rental income", "rentalIncome"],
  ["Tax on rent", "rentalTax"],
  ["Real estate value", "realEstateValueWithAppreciation"],
  ["Real estate capital gains tax paid", "realEstateTax"],
  ["Real estate after tax if sold", "realEstateAfterTaxValue"],
  ["Real estate in today's money", "inflationAdjustedRealEstateValue"],
  ["Real estate withdrawal shortfall", "realEstateWithdrawalShortfall"],
  ["Fund before withdrawal", "mutualFundValueAfterCAGR"],
  ["Withdrawal requested", "inflationAdjustedAnnualWithdrawal"],
  ["Fund withdrawal shortfall", "withdrawalShortfall"],
  ["Fund capital gains tax paid", "mutualFundTax"],
  ["Fund balance", "mutualFundValueAfterWithdrawal"],
  ["Fund after tax if sold", "mutualFundAfterTaxValue"],
  ["Fund balance in today's money", "inflationAdjustedMutualFundValueAfterWithdrawal"],
]

// Amounts are rounded to whole rupees, matching the table
export const toCSV = (results: YearlyResult[]) =>
  [
    COLUMNS.map(([label]) => label).join(","),
    ...results.map((row) => COLUMNS.map(([, key]) => Math.round(row[key])).join(",")),
  ].join("\n")
