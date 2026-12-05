import { test } from "node:test"
import assert from "node:assert/strict"
import { formatINR } from "./format.ts"

test("uses Indian digit grouping and no decimals", () => {
  assert.equal(formatINR(0), "₹0")
  assert.equal(formatINR(100000), "₹1,00,000")
  assert.equal(formatINR(12345678.9), "₹1,23,45,679")
})
