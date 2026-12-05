"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import GoalPanel from "@/components/tracker/GoalPanel"
import Logo from "@/components/Logo"
import Months from "@/components/tracker/Months"
import Overview from "@/components/tracker/Overview"
import Stocks from "@/components/tracker/Stocks"
import ThemeToggle from "@/components/ThemeToggle"
import type { Finances } from "@/lib/tracker/data"
import { SAMPLE } from "@/lib/tracker/sample"

export default function Tracker() {
  const [saved, setSaved] = useState<Finances>()
  const [sample, setSample] = useState<Finances>()
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/tracker")
      .then(async (response) => {
        const body = await response.json()
        if (!response.ok) throw new Error(body.error)
        setSaved(body)
      })
      .catch((e) => setError(e.message))
  }, [])

  const data = sample ?? saved

  // Sample figures are never written to disk
  const update = async (next: Finances) => {
    if (sample) return setSample(next)
    try {
      const response = await fetch("/api/tracker", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(next) })
      if (!response.ok) throw new Error()
      setSaved(next)
      setError("")
    } catch {
      setError("Your last change was not saved. Check that the app is still running.")
    }
  }

  return (
    <div className="min-h-screen bg-neutral-100/70 dark:bg-black">
      <header className="bg-gradient-to-br from-emerald-950 to-emerald-800 pb-20 text-white dark:from-emerald-950 dark:to-neutral-950">
        <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <h1 className="text-2xl font-semibold tracking-tight">Money Tracker</h1>
            <div className="ml-auto"><ThemeToggle /></div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-emerald-100/80">
            <Link href="/" className="underline underline-offset-4">Back to the calculator</Link>
            <p>Your record stays in a file on this computer.</p>
            <Button size="sm" variant="outline" className="text-neutral-900 dark:text-neutral-100" onClick={() => setSample(sample ? undefined : SAMPLE)}>
              {sample ? "Back to my data" : "View sample data"}
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto -mt-12 max-w-6xl space-y-4 px-4 pb-10 sm:px-6">
        {sample && <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">Sample data: made-up figures. Changes here are not saved.</p>}
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300">{error}</p>}
        {data && (
          <Tabs defaultValue="overview" key={sample ? "sample" : "mine"}>
            <TabsList className="grid w-full grid-cols-4 shadow-md sm:w-[28rem]">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="months">Months</TabsTrigger>
              <TabsTrigger value="stocks">Stocks</TabsTrigger>
              <TabsTrigger value="goal">Goal</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="mt-4"><Overview data={data} /></TabsContent>
            <TabsContent value="months" className="mt-4"><Months data={data} onChange={update} /></TabsContent>
            <TabsContent value="stocks" className="mt-4"><Stocks data={data} onChange={update} /></TabsContent>
            <TabsContent value="goal" className="mt-4"><GoalPanel data={data} onChange={update} /></TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  )
}
