import { seal, unseal } from "./crypto.ts"
import { EMPTY, isFinances, type Finances } from "./data.ts"

export type Query = (strings: TemplateStringsArray, ...values: unknown[]) => PromiseLike<unknown>

type Row = { payload: string; revision: number }

// The record is one encrypted row. The revision stops an out-of-date tab or
// device from overwriting newer changes, and the previous version is kept.
export function databaseStore(sql: Query, key: string) {
  const prepare = () => sql`CREATE TABLE IF NOT EXISTS tracker_record (
    id int PRIMARY KEY, payload text NOT NULL, previous text, revision int NOT NULL)`

  return {
    async load(): Promise<{ finances: Finances; revision: number }> {
      await prepare()
      const [row] = (await sql`SELECT payload, revision FROM tracker_record WHERE id = 1`) as Row[]
      if (!row) return { finances: EMPTY, revision: 0 }
      const finances = JSON.parse(unseal(row.payload, key))
      if (!isFinances(finances)) throw new Error("The stored record is not in the expected shape")
      return { finances, revision: row.revision }
    },

    // Returns the new revision, or null if the record changed since it was read
    async save(finances: Finances, revision: number): Promise<number | null> {
      await prepare()
      const payload = seal(JSON.stringify(finances), key)
      const rows = (revision === 0
        ? await sql`INSERT INTO tracker_record (id, payload, revision) VALUES (1, ${payload}, 1)
            ON CONFLICT (id) DO NOTHING RETURNING revision`
        : await sql`UPDATE tracker_record SET previous = payload, payload = ${payload}, revision = revision + 1
            WHERE id = 1 AND revision = ${revision} RETURNING revision`) as Row[]
      return rows[0]?.revision ?? null
    },
  }
}
