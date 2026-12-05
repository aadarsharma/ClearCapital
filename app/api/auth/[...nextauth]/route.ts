import NextAuth from "next-auth"
import { authOptions } from "@/lib/tracker/auth"
import { trackerMode } from "@/lib/tracker/config"

const handler = NextAuth(authOptions)

// Sign-in exists only where the tracker is online
const guarded = (request: Request, context: unknown) =>
  trackerMode() === "online" ? handler(request, context) : new Response("Not found", { status: 404 })

export { guarded as GET, guarded as POST }
