import { test } from "node:test"
import assert from "node:assert/strict"
import { formatINR, formatINRCompact } from "./format.ts"

test("uses Indian digit grouping and no decimals", () => {
  assert.equal(formatINR(0), "₹0")
  assert.equal(formatINR(100000), "₹1,00,000")
  assert.equal(formatINR(12345678.9), "₹1,23,45,679")
})

test("compact labels use thousands, lakhs and crores", () => {
  assert.deepEqual([0, 5000, 250000, 12500000].map(formatINRCompact), ["₹0", "₹5K", "₹2.5L", "₹1.3Cr"])
})
