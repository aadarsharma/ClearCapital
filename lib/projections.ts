export interface ProjectionInput {
  principal: number
  appreciationRates: number[]
  cagr: number
  inflationRates: number[]
  withdrawal: number
  years: number
  monthlyContribution: number
  stepUpRate: number
  withdrawFromRealEstate: boolean
}

export interface YearlyResult {
  year: number
  principal: number
  annualContribution: number
  // End-of-year value, after any withdrawal
  realEstateValueWithAppreciation: number
  inflationAdjustedRealEstateValue: number
  realEstateWithdrawalShortfall: number
  mutualFundValueAfterCAGR: number
  inflationAdjustedAnnualWithdrawal: number
  withdrawalShortfall: number
  mutualFundValueAfterWithdrawal: number
  inflationAdjustedMutualFundValueAfterWithdrawal: number
}

// A list shorter than the duration repeats its last rate.
const rateFor = (rates: number[], year: number) =>
  rates[year - 1] ?? rates[rates.length - 1] ?? 0

// Year 0 is the starting position. Withdrawals come from the mutual fund, and
// also from real estate when requested, as if part of it could be sold.
export function calculateProjections({
  principal,
  appreciationRates,
  cagr,
  inflationRates,
  withdrawal,
  years,
  monthlyContribution,
  stepUpRate,
  withdrawFromRealEstate,
}: ProjectionInput): YearlyResult[] {
  const results: YearlyResult[] = [
    {
      year: 0,
      principal,
      annualContribution: 0,
      realEstateValueWithAppreciation: principal,
      inflationAdjustedRealEstateValue: principal,
      realEstateWithdrawalShortfall: 0,
      mutualFundValueAfterCAGR: principal,
      inflationAdjustedAnnualWithdrawal: 0,
      withdrawalShortfall: 0,
      mutualFundValueAfterWithdrawal: principal,
      inflationAdjustedMutualFundValueAfterWithdrawal: principal,
    },
  ]

  let realEstateValue = principal
  let mutualFundValue = principal
  let annualContribution = monthlyContribution * 12
  let inflationFactor = 1

  for (let year = 1; year <= years; year++) {
    if (year > 1) {
      annualContribution *= 1 + stepUpRate / 100
    }
    inflationFactor *= 1 + rateFor(inflationRates, year) / 100

    const grownProperty =
      realEstateValue * (1 + rateFor(appreciationRates, year) / 100) + annualContribution
    const grownValue = mutualFundValue * (1 + cagr / 100) + annualContribution
    const annualWithdrawal = withdrawal * inflationFactor
    mutualFundValue = Math.max(0, grownValue - annualWithdrawal)
    const propertyWithdrawal = withdrawFromRealEstate ? annualWithdrawal : 0
    realEstateValue = Math.max(0, grownProperty - propertyWithdrawal)

    results.push({
      year,
      principal,
      annualContribution,
      realEstateValueWithAppreciation: realEstateValue,
      inflationAdjustedRealEstateValue: realEstateValue / inflationFactor,
      realEstateWithdrawalShortfall: Math.max(0, propertyWithdrawal - grownProperty),
      mutualFundValueAfterCAGR: grownValue,
      inflationAdjustedAnnualWithdrawal: annualWithdrawal,
      withdrawalShortfall: Math.max(0, annualWithdrawal - grownValue),
      mutualFundValueAfterWithdrawal: mutualFundValue,
      inflationAdjustedMutualFundValueAfterWithdrawal: mutualFundValue / inflationFactor,
    })
  }

  return results
}
