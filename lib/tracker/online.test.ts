import { test } from "node:test"
import assert from "node:assert/strict"
import { randomBytes } from "node:crypto"
import { ONLINE_SETTINGS, isOwner, trackerMode } from "./config.ts"
import { seal, unseal } from "./crypto.ts"
import { EMPTY } from "./data.ts"
import { databaseStore, type Query } from "./database.ts"

const key = randomBytes(32).toString("base64")
const configured = { VERCEL: "1", VERCEL_ENV: "production", DATABASE_URL: "x", ...Object.fromEntries(ONLINE_SETTINGS.map((name) => [name, "x"])) }

test("online only in production with every setting present", () => {
  assert.equal(trackerMode({}), "local")
  assert.equal(trackerMode(configured), "online")
  assert.equal(trackerMode({ ...configured, VERCEL_ENV: "preview" }), "off")
  for (const name of ONLINE_SETTINGS) assert.equal(trackerMode({ ...configured, [name]: "" }), "off", name)
})

test("accepts the database address under either name", () => {
  const unnamed = { ...configured, DATABASE_URL: "" }
  assert.equal(trackerMode(unnamed), "off")
  assert.equal(trackerMode({ ...unnamed, THINKCAPITAL_DATABASE_URL: "x" }), "online")
})

test("only the allowed account is the owner", () => {
  assert.ok(isOwner("42", { ALLOWED_GITHUB_ID: "42" }))
  assert.equal(isOwner("43", { ALLOWED_GITHUB_ID: "42" }), false)
  assert.equal(isOwner(undefined, {}), false)
  assert.equal(isOwner("", { ALLOWED_GITHUB_ID: "" }), false)
})

test("encryption round trips and rejects the wrong key or altered text", () => {
  const sealed = seal("salary 85000", key)
  assert.ok(!sealed.includes("85000"))
  assert.equal(unseal(sealed, key), "salary 85000")
  assert.throws(() => unseal(sealed, randomBytes(32).toString("base64")))
  const [iv, tag, body] = sealed.split(".")
  assert.throws(() => unseal([iv, tag, Buffer.from("changed").toString("base64") + body].join("."), key))
  assert.throws(() => seal("x", "too-short"), /32 random bytes/)
})

// Stands in for the database, following the three statements the store sends
function fakeDatabase() {
  let row: { payload: string; revision: number } | undefined
  const query: Query = async (strings, ...values) => {
    const statement = strings.join("?")
    if (statement.startsWith("SELECT")) return row ? [row] : []
    if (statement.startsWith("INSERT")) return row ? [] : [(row = { payload: values[0] as string, revision: 1 })]
    if (statement.startsWith("UPDATE")) {
      return row?.revision === values[1] ? [(row = { payload: values[0] as string, revision: row!.revision + 1 })] : []
    }
    return []
  }
  return { query, stored: () => row?.payload }
}

test("stores the record encrypted and refuses out-of-date saves", async () => {
  const fake = fakeDatabase()
  const store = databaseStore(fake.query, key)
  assert.deepEqual(await store.load(), { finances: EMPTY, revision: 0 })
  const record = { ...EMPTY, goal: { ...EMPTY.goal, name: "House deposit" } }
  assert.equal(await store.save(record, 0), 1)
  assert.ok(!fake.stored()!.includes("House"))
  assert.deepEqual(await store.load(), { finances: record, revision: 1 })
  assert.equal(await store.save(EMPTY, 0), null)
  assert.equal(await store.save(record, 1), 2)
  assert.equal(await store.save(EMPTY, 1), null)
})
