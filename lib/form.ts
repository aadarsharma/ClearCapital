import type { ProjectionInput } from "./projections.ts"

export const EMPTY_FORM = {
  principal: "",
  years: "",
  appreciationRates: "",
  cagr: "",
  inflationRates: "",
  monthlyContribution: "",
  stepUpRate: "",
  withdrawal: "",
  withdrawFromRealEstate: "",
  rentalYield: "",
  rentalTaxRate: "",
  realEstateTaxRate: "",
  mutualFundTaxRate: "",
}

export type FormValues = typeof EMPTY_FORM

// One number, or several separated by commas
export const RATE_LIST_PATTERN = "\\s*-?\\d+(\\.\\d+)?(\\s*,\\s*-?\\d+(\\.\\d+)?)*\\s*,?\\s*"

const toNumber = (value: string) => parseFloat(value) || 0

const toRates = (value: string) =>
  value
    .split(",")
    .filter((rate) => rate.trim() !== "")
    .map(toNumber)

export const toInput = (values: FormValues): ProjectionInput => ({
  principal: toNumber(values.principal),
  years: toNumber(values.years),
  appreciationRates: toRates(values.appreciationRates),
  cagr: toNumber(values.cagr),
  inflationRates: toRates(values.inflationRates),
  monthlyContribution: toNumber(values.monthlyContribution),
  stepUpRate: toNumber(values.stepUpRate),
  withdrawal: toNumber(values.withdrawal),
  withdrawFromRealEstate: values.withdrawFromRealEstate === "1",
  rentalYield: toNumber(values.rentalYield),
  rentalTaxRate: toNumber(values.rentalTaxRate),
  realEstateTaxRate: toNumber(values.realEstateTaxRate),
  mutualFundTaxRate: toNumber(values.mutualFundTaxRate),
})

export function toQuery(values: FormValues) {
  const filled = Object.entries(values).filter(([, value]) => value !== "")
  return new URLSearchParams(filled).toString()
}

// Returns null when the query holds no calculator inputs
export function fromQuery(query: string): FormValues | null {
  const params = new URLSearchParams(query)
  const keys = Object.keys(EMPTY_FORM) as (keyof FormValues)[]
  if (!keys.some((key) => params.has(key))) return null
  const values = { ...EMPTY_FORM }
  for (const key of keys) values[key] = params.get(key) ?? ""
  return values
}

// Links can be edited by hand, so apply the same limits as the form
export function isValidForm(values: FormValues) {
  const isNumber = (value: string, min = -Infinity, max = Infinity) =>
    value === "" || (Number.isFinite(Number(value)) && Number(value) >= min && Number(value) <= max)
  const isRateList = (value: string) =>
    value === "" || new RegExp(`^(?:${RATE_LIST_PATTERN})$`).test(value)
  const years = Number(values.years)

  return (
    Number.isInteger(years) &&
    years >= 1 &&
    years <= 100 &&
    isNumber(values.principal, 0) &&
    isNumber(values.monthlyContribution, 0) &&
    isNumber(values.withdrawal, 0) &&
    isNumber(values.cagr) &&
    isNumber(values.stepUpRate) &&
    isNumber(values.rentalYield, 0, 100) &&
    isNumber(values.rentalTaxRate, 0, 100) &&
    isNumber(values.realEstateTaxRate, 0, 100) &&
    isNumber(values.mutualFundTaxRate, 0, 100) &&
    isRateList(values.appreciationRates) &&
    isRateList(values.inflationRates)
  )
}
