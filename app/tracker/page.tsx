import type { Metadata } from "next"
import { notFound } from "next/navigation"
import SignIn from "@/components/tracker/SignIn"
import Tracker from "@/components/tracker/Tracker"
import { signedInOwner } from "@/lib/tracker/auth"
import { trackerMode } from "@/lib/tracker/config"

export const metadata: Metadata = { title: "Money Tracker", description: "My private finance record", robots: { index: false } }
export const dynamic = "force-dynamic"

export default async function Page() {
  const mode = trackerMode()
  if (mode === "off") notFound()
  if (mode === "online" && !(await signedInOwner())) return <SignIn />
  return <Tracker online={mode === "online"} />
}
