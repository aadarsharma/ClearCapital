import { test } from "node:test"
import assert from "node:assert/strict"
import { toCSV } from "./csv.ts"
import { EMPTY_FORM, toInput } from "./form.ts"
import { calculateProjections } from "./projections.ts"

test("has a header, one line per year and matching column counts", () => {
  const lines = toCSV(calculateProjections(toInput({ ...EMPTY_FORM, years: "2", principal: "1000.4" }))).split("\n")
  assert.equal(lines.length, 4)
  assert.ok(lines.every((line) => line.split(",").length === lines[0].split(",").length))
  assert.ok(lines[1].startsWith("0,0,0,0,1000,"))
})
