import { copyFile, mkdir, readFile, rename, writeFile } from "node:fs/promises"
import path from "node:path"
import { EMPTY, isFinances, type Finances } from "./data"

const FILE = path.join(process.cwd(), "data", "finances.json")

export async function load(): Promise<Finances> {
  try {
    const saved = JSON.parse(await readFile(FILE, "utf8"))
    if (!isFinances(saved)) throw new Error("data/finances.json is not in the expected shape")
    return saved
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return EMPTY
    throw error
  }
}

// Keeps the previous version, and never leaves a half-written file
export async function save(finances: Finances) {
  await mkdir(path.dirname(FILE), { recursive: true })
  await copyFile(FILE, `${FILE}.bak`).catch(() => {})
  await writeFile(`${FILE}.tmp`, JSON.stringify(finances, null, 2), { mode: 0o600 })
  await rename(`${FILE}.tmp`, FILE)
}
