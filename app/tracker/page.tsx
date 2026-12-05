import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Tracker from "@/components/tracker/Tracker"
import { TRACKER_ENABLED } from "@/lib/tracker/enabled"

export const metadata: Metadata = { title: "Money Tracker", description: "My private finance record" }

export default function Page() {
  if (!TRACKER_ENABLED) notFound()
  return <Tracker />
}
