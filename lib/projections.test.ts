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
