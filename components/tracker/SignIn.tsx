import Logo from "@/components/Logo"
import { Card } from "@/components/ui/card"

export default function SignIn() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-950 to-emerald-800 p-4 dark:to-neutral-950">
      <Card className="flex w-full max-w-sm flex-col items-center rounded-xl p-8 text-center shadow-md">
        <Logo />
        <h1 className="mt-4 text-xl font-semibold">Money Tracker</h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">This is a private record. Only its owner can sign in.</p>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- an API route needs a full page load */}
        <a href="/api/auth/signin?callbackUrl=/tracker" className="mt-5 w-full rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800">Sign in</a>
      </Card>
    </main>
  )
}
