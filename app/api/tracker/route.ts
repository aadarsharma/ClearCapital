import { neon } from "@neondatabase/serverless"
import { NextResponse } from "next/server"
import { signedInOwner } from "@/lib/tracker/auth"
import { databaseUrl, trackerMode } from "@/lib/tracker/config"
import { isFinances } from "@/lib/tracker/data"
import { databaseStore } from "@/lib/tracker/database"
import { load, save } from "@/lib/tracker/store"

export const dynamic = "force-dynamic"

const reply = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "cache-control": "no-store" } })

const database = () => databaseStore(neon(databaseUrl()!), process.env.TRACKER_KEY!)

// Returns the refusal to send, or null if the request may proceed
async function refusal(request: Request, writing: boolean) {
  const mode = trackerMode()
  if (mode === "off") return reply({ error: "The tracker is not available here" }, 403)
  if (writing && request.headers.get("content-type") !== "application/json") return reply({ error: "Unexpected request" }, 403)
  if (mode === "local") {
    // Refuse other host names, so a website cannot reach this data through DNS tricks
    const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(request.headers.get("host") ?? "")
    return local ? null : reply({ error: "Local access only" }, 403)
  }
  if (!(await signedInOwner())) return reply({ error: "Sign in to see your record" }, 401)
  if (writing && request.headers.get("origin") !== new URL(process.env.NEXTAUTH_URL!).origin) {
    return reply({ error: "Unexpected request" }, 403)
  }
  return null
}

export async function GET(request: Request) {
  const refused = await refusal(request, false)
  if (refused) return refused
  try {
    return reply(trackerMode() === "online" ? await database().load() : { finances: await load(), revision: 0 })
  } catch (error) {
    console.error("Tracker read failed:", (error as Error).message)
    return reply({ error: "Couldn't read your record" }, 500)
  }
}

export async function PUT(request: Request) {
  const refused = await refusal(request, true)
  if (refused) return refused
  const body = await request.json().catch(() => null)
  if (!isFinances(body?.finances) || !Number.isInteger(body.revision)) return reply({ error: "Unexpected data" }, 400)
  try {
    if (trackerMode() === "local") {
      await save(body.finances)
      return reply({ revision: 0 })
    }
    const revision = await database().save(body.finances, body.revision)
    return revision === null
      ? reply({ error: "Your record changed in another tab or device. Reload, then make the change again." }, 409)
      : reply({ revision })
  } catch (error) {
    console.error("Tracker save failed:", (error as Error).message)
    return reply({ error: "Your last change was not saved" }, 500)
  }
}
