// Handles quoted fields, including commas and line breaks inside quotes
export function parseCSV(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let quoted = false
  const source = text.replace(/^﻿/, "")
  for (let i = 0; i < source.length; i++) {
    const char = source[i]
    if (quoted) {
      if (char !== '"') field += char
      else if (source[i + 1] === '"') field += source[++i]
      else quoted = false
    } else if (char === '"') quoted = true
    else if (char === ",") {
      row.push(field.trim())
      field = ""
    } else if (char === "\n") {
      rows.push([...row, field.trim()])
      row = []
      field = ""
    } else field += char
  }
  if (field || row.length) rows.push([...row, field.trim()])
  return rows.filter((r) => r.some(Boolean))
}

const normalise = (name: string) => name.toLowerCase().replace(/[^a-z]/g, "")

// Exports can have title rows above the header, so search for it
export function readTable(text: string, required: string[]) {
  const rows = parseCSV(text)
  const start = rows.findIndex((row) => {
    const names = row.map(normalise)
    return required.every((name) => names.includes(normalise(name)))
  })
  if (start < 0) throw new Error(`This file needs the columns: ${required.join(", ")}`)
  const header = rows[start].map(normalise)
  return rows.slice(start + 1).map((row) => (name: string) => row[header.indexOf(normalise(name))] ?? "")
}

export const toAmount = (value: string) => Number(value.replace(/[,₹\s]/g, "") || NaN)

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]

// Accepts 2026-04-30, 30-04-2026, 30/04/2026 and 30 Apr 2026
export function toDate(value: string) {
  const text = value.trim()
  let parts = text.match(/^(\d{4})-(\d{2})-(\d{2})/)?.slice(1).map(Number)
  if (!parts) {
    const match = text.match(/^(\d{1,2})[-/ ](\d{1,2}|[A-Za-z]{3})[-/ ](\d{4})/)
    if (match) {
      const month = /\d/.test(match[2]) ? Number(match[2]) : MONTHS.indexOf(match[2].toLowerCase()) + 1
      parts = [Number(match[3]), month, Number(match[1])]
    }
  }
  const [year, month, day] = parts ?? []
  const date = new Date(Date.UTC(year, month - 1, day))
  if (!parts || date.getUTCMonth() !== month - 1) throw new Error(`Unreadable date: "${value}"`)
  return date.toISOString().slice(0, 10)
}
