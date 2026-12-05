import { NextResponse } from "next/server"
import { isFinances } from "@/lib/tracker/data"
import { TRACKER_ENABLED } from "@/lib/tracker/enabled"
import { load, save } from "@/lib/tracker/store"

export const dynamic = "force-dynamic"

// Refuse other host names, so a website cannot reach this data through DNS tricks
const isLocal = (request: Request) =>
  TRACKER_ENABLED && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(request.headers.get("host") ?? "")
const refused = () => NextResponse.json({ error: "Local access only" }, { status: 403 })

export async function GET(request: Request) {
  if (!isLocal(request)) return refused()
  try {
    return NextResponse.json(await load())
  } catch {
    return NextResponse.json({ error: "Couldn't read data/finances.json" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  if (!isLocal(request) || request.headers.get("content-type") !== "application/json") return refused()
  const body = await request.json().catch(() => null)
  if (!isFinances(body)) return NextResponse.json({ error: "Unexpected data" }, { status: 400 })
  await save(body)
  return NextResponse.json({ ok: true })
}
