import { test } from "node:test"
import assert from "node:assert/strict"
import { EMPTY_FORM, fromQuery, isValidForm, toInput, toQuery } from "./form.ts"

const values = { ...EMPTY_FORM, years: "10", principal: "500000", appreciationRates: "6, 5.5", withdrawFromRealEstate: "1" }

test("a shared link restores the same inputs", () => {
  assert.deepEqual(fromQuery(`?${toQuery(values)}`), values)
  assert.equal(fromQuery(""), null)
  assert.equal(fromQuery("?utm_source=x"), null)
})

test("form text becomes projection input", () => {
  const input = toInput(values)
  assert.deepEqual(input.appreciationRates, [6, 5.5])
  assert.equal(input.withdrawFromRealEstate, true)
  assert.equal(input.cagr, 0)
})

test("hand-edited links outside the form limits are rejected", () => {
  assert.ok(isValidForm(values))
  for (const bad of [{ years: "" }, { years: "1000000000" }, { years: "2.5" }, { principal: "-1" }, { cagr: "abc" }, { inflationRates: "6,x" }, { inflationRates: "6, -100" }, { inflationRates: "101" }, { appreciationRates: "-101" }, { cagr: "-101" }, { cagr: "101" }, { stepUpRate: "-101" }, { mutualFundTaxRate: "101" }, { rentalYield: "-1" }]) {
    assert.equal(isValidForm({ ...values, ...bad }), false, JSON.stringify(bad))
  }
})

test("rates at the limits are accepted", () => {
  assert.ok(isValidForm({ ...values, appreciationRates: "-100, 100,", cagr: "-100", inflationRates: "-50, 100", stepUpRate: "100" }))
})
