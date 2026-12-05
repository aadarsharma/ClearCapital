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
  rentalYield: number
  rentalTaxRate: number
  realEstateTaxRate: number
  mutualFundTaxRate: number
}

export interface YearlyResult {
  year: number
  principal: number
  annualContribution: number
  // Cumulative inflation since year 0
  inflationFactor: number
  rentalIncome: number
  rentalTax: number
  // Capital gains tax paid on this year's withdrawal
  realEstateTax: number
  mutualFundTax: number
  // What would be left after capital gains tax if sold at the end of the year
  realEstateAfterTaxValue: number
  mutualFundAfterTaxValue: number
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

const taxOnGain = (value: number, cost: number, rate: number) =>
  Math.max(0, value - cost) * rate

// Sells enough to leave `needed` in hand after capital gains tax. The cost of the
// holding is averaged, so each sale carries the same share of gain.
function sell(value: number, cost: number, needed: number, rate: number) {
  if (needed <= 0) return { value, cost, tax: 0, shortfall: 0 }
  const inHandIfAllSold = value - taxOnGain(value, cost, rate)
  if (needed >= inHandIfAllSold) {
    return { value: 0, cost: 0, tax: value - inHandIfAllSold, shortfall: needed - inHandIfAllSold }
  }
  const gainShare = Math.max(0, value - cost) / value
  const sold = needed / (1 - rate * gainShare)
  return { value: value - sold, cost: cost * (1 - sold / value), tax: sold - needed, shortfall: 0 }
}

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
  rentalYield,
  rentalTaxRate,
  realEstateTaxRate,
  mutualFundTaxRate,
}: ProjectionInput): YearlyResult[] {
  const results: YearlyResult[] = [
    {
      year: 0,
      principal,
      annualContribution: 0,
      inflationFactor: 1,
      rentalIncome: 0,
      rentalTax: 0,
      realEstateTax: 0,
      mutualFundTax: 0,
      realEstateAfterTaxValue: principal,
      mutualFundAfterTaxValue: principal,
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
  let realEstateCost = principal
  let mutualFundCost = principal

  for (let year = 1; year <= years; year++) {
    if (year > 1) {
      annualContribution *= 1 + stepUpRate / 100
    }
    inflationFactor *= 1 + rateFor(inflationRates, year) / 100

    // Rent is earned on the opening value and reinvested after tax
    const rentalIncome = (realEstateValue * rentalYield) / 100
    const rentalTax = (rentalIncome * rentalTaxRate) / 100
    const reinvestedRent = rentalIncome - rentalTax

    const grownProperty =
      realEstateValue * (1 + rateFor(appreciationRates, year) / 100) +
      annualContribution +
      reinvestedRent
    const grownValue = mutualFundValue * (1 + cagr / 100) + annualContribution
    const annualWithdrawal = withdrawal * inflationFactor

    const property = sell(
      grownProperty,
      realEstateCost + annualContribution + reinvestedRent,
      withdrawFromRealEstate ? annualWithdrawal : 0,
      realEstateTaxRate / 100
    )
    const fund = sell(
      grownValue,
      mutualFundCost + annualContribution,
      annualWithdrawal,
      mutualFundTaxRate / 100
    )
    realEstateValue = property.value
    realEstateCost = property.cost
    mutualFundValue = fund.value
    mutualFundCost = fund.cost

    results.push({
      year,
      principal,
      annualContribution,
      inflationFactor,
      rentalIncome,
      rentalTax,
      realEstateTax: property.tax,
      mutualFundTax: fund.tax,
      realEstateAfterTaxValue:
        realEstateValue - taxOnGain(realEstateValue, realEstateCost, realEstateTaxRate / 100),
      mutualFundAfterTaxValue:
        mutualFundValue - taxOnGain(mutualFundValue, mutualFundCost, mutualFundTaxRate / 100),
      realEstateValueWithAppreciation: realEstateValue,
      inflationAdjustedRealEstateValue: realEstateValue / inflationFactor,
      realEstateWithdrawalShortfall: property.shortfall,
      mutualFundValueAfterCAGR: grownValue,
      inflationAdjustedAnnualWithdrawal: annualWithdrawal,
      withdrawalShortfall: fund.shortfall,
      mutualFundValueAfterWithdrawal: mutualFundValue,
      inflationAdjustedMutualFundValueAfterWithdrawal: mutualFundValue / inflationFactor,
    })
  }

  return results
}
