import { test } from "node:test"
import assert from "node:assert/strict"
import { calculateProjections, type ProjectionInput } from "./projections.ts"

const base: ProjectionInput = {
  principal: 100000,
  appreciationRates: [0],
  cagr: 0,
  inflationRates: [0],
  withdrawal: 0,
  years: 2,
  monthlyContribution: 0,
  stepUpRate: 0,
  withdrawFromRealEstate: false,
  rentalYield: 0,
  rentalTaxRate: 0,
  realEstateTaxRate: 0,
  mutualFundTaxRate: 0,
}

const close = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} != ${expected}`)

test("year 0 is the untouched principal", () => {
  const [start, first] = calculateProjections({ ...base, cagr: 10, withdrawal: 5000, monthlyContribution: 1000 })
  assert.equal(start.year, 0)
  assert.equal(start.mutualFundValueAfterCAGR, 100000)
  assert.equal(start.realEstateValueWithAppreciation, 100000)
  assert.equal(start.inflationAdjustedAnnualWithdrawal, 0)
  close(first.mutualFundValueAfterCAGR, 122000)
})

test("a duration of N years ends at year N", () => {
  assert.deepEqual(calculateProjections(base).map((r) => r.year), [0, 1, 2])
  assert.equal(calculateProjections({ ...base, years: 0 }).length, 1)
})

test("variable inflation compounds year over year", () => {
  const rows = calculateProjections({ ...base, inflationRates: [7, 2], withdrawal: 1000 })
  close(rows[1].inflationAdjustedAnnualWithdrawal, 1070)
  close(rows[2].inflationAdjustedAnnualWithdrawal, 1000 * 1.07 * 1.02)
  close(rows[2].inflationAdjustedMutualFundValueAfterWithdrawal, rows[2].mutualFundValueAfterWithdrawal / (1.07 * 1.02))
})

test("short rate lists repeat the last rate; empty lists mean 0%", () => {
  close(calculateProjections({ ...base, appreciationRates: [10] })[2].realEstateValueWithAppreciation, 121000)
  close(calculateProjections({ ...base, appreciationRates: [] })[2].realEstateValueWithAppreciation, 100000)
})

test("contributions step up from year 2", () => {
  const rows = calculateProjections({ ...base, principal: 0, monthlyContribution: 100, stepUpRate: 10 })
  close(rows[2].mutualFundValueAfterCAGR, 1200 + 1320)
})

test("withdrawals carry forward, affect only the mutual fund, and stop at 0", () => {
  const rows = calculateProjections({ ...base, withdrawal: 60000 })
  close(rows[2].mutualFundValueAfterCAGR, 40000)
  assert.equal(rows[2].mutualFundValueAfterWithdrawal, 0)
  close(rows[2].realEstateValueWithAppreciation, 100000)
})

test("reports the part of a withdrawal the fund cannot cover", () => {
  const rows = calculateProjections({ ...base, withdrawal: 60000, years: 3 })
  assert.deepEqual(rows.map((r) => r.withdrawalShortfall), [0, 0, 20000, 60000])
})

test("withdrawals can apply to real estate too", () => {
  const rows = calculateProjections({ ...base, withdrawal: 60000, withdrawFromRealEstate: true })
  close(rows[1].realEstateValueWithAppreciation, 40000)
  assert.equal(rows[2].realEstateValueWithAppreciation, 0)
  close(rows[2].realEstateWithdrawalShortfall, 20000)
})

test("real estate is also shown in today's money", () => {
  const rows = calculateProjections({ ...base, inflationRates: [10] })
  close(rows[2].inflationAdjustedRealEstateValue, 100000 / 1.21)
})

test("rent is taxed, reinvested and counted as cost", () => {
  const [, first, second] = calculateProjections({ ...base, rentalYield: 5, rentalTaxRate: 20, realEstateTaxRate: 10 })
  close(first.rentalIncome, 5000)
  close(first.rentalTax, 1000)
  close(first.realEstateValueWithAppreciation, 104000)
  close(first.realEstateAfterTaxValue, 104000)
  close(second.rentalIncome, 5200)
})

test("a withdrawal sells enough to cover tax on the gain", () => {
  const [, row] = calculateProjections({ ...base, years: 1, cagr: 100, mutualFundTaxRate: 10, withdrawal: 95000 })
  close(row.mutualFundTax, 5000)
  close(row.mutualFundValueAfterWithdrawal, 100000)
  close(row.mutualFundAfterTaxValue, 95000)
  assert.equal(row.withdrawalShortfall, 0)
})

test("selling everything reports the shortfall after tax", () => {
  const [, row] = calculateProjections({
    ...base, years: 1, cagr: 100, appreciationRates: [100], withdrawal: 500000,
    mutualFundTaxRate: 10, realEstateTaxRate: 20, withdrawFromRealEstate: true,
  })
  close(row.mutualFundTax, 10000)
  close(row.withdrawalShortfall, 310000)
  close(row.realEstateTax, 20000)
  close(row.realEstateWithdrawalShortfall, 320000)
  assert.equal(row.mutualFundValueAfterWithdrawal, 0)
})

test("losses are not taxed and a 100% rate stays finite", () => {
  const [, loss] = calculateProjections({ ...base, years: 1, cagr: -50, mutualFundTaxRate: 10, withdrawal: 1000 })
  assert.equal(loss.mutualFundTax, 0)
  const rows = calculateProjections({ ...base, principal: 0, cagr: 10, mutualFundTaxRate: 100, withdrawal: 1000 })
  assert.ok(rows.every((r) => Object.values(r).every(Number.isFinite)))
})
