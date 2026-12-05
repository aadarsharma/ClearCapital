"use client"

import Link from 'next/link'
import { useCallback, useRef, useState } from 'react'
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import FinancialForm from '../components/FinancialForm'
import Logo from '../components/Logo'
import ResultsActions from '../components/ResultsActions'
import ResultsSummary from '../components/ResultsSummary'
import ThemeToggle from '../components/ThemeToggle'
import ResultsTable from '../components/ResultsTable'
import ProjectionChart from '../components/ProjectionChart'
import { calculateProjections, type ProjectionInput, type YearlyResult } from '@/lib/projections'

export default function Home() {
  const [projection, setProjection] = useState<{ input: ProjectionInput; results: YearlyResult[] }>()
  const resultsRef = useRef<HTMLElement>(null)

  const handleCalculate = useCallback((input: ProjectionInput) => {
    setProjection({ input, results: calculateProjections(input) })
    // On narrow screens the results sit below the form
    if (window.matchMedia('(max-width: 1023px)').matches) {
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth' }))
    }
  }, [])

  return (
    <div className="min-h-screen bg-neutral-100/70 dark:bg-black">
      <header className="bg-gradient-to-br from-emerald-950 to-emerald-800 dark:from-emerald-950 dark:to-neutral-950 pb-20 text-white">
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <h1 className="text-2xl font-semibold tracking-tight">ThinkCapital</h1>
            <div className="ml-auto flex items-center gap-4">
              {process.env.NEXT_PUBLIC_TRACKER && (
                <Link href="/tracker" className="text-sm underline underline-offset-4">Money Tracker</Link>
              )}
              <ThemeToggle />
            </div>
          </div>
          <p className="mt-4 max-w-xl text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
            Property or mutual funds? See where your money could go.
          </p>
          <p className="mt-2 text-sm text-emerald-100/80">
            Compare both with inflation, contributions, withdrawals, rent and taxes.
          </p>
        </div>
      </header>
      <main className="mx-auto -mt-12 grid max-w-7xl items-start gap-5 px-4 pb-10 sm:px-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Card className="rounded-xl p-5 shadow-md">
          <FinancialForm onSubmit={handleCalculate} onClear={() => setProjection(undefined)} />
        </Card>
        <section ref={resultsRef} aria-label="Results" aria-live="polite" className="min-w-0 scroll-mt-4 space-y-4">
          {!projection ? (
            <Card className="flex min-h-80 flex-col items-center justify-center rounded-xl p-8 text-center shadow-md">
              <svg aria-hidden="true" viewBox="0 0 120 60" className="mb-4 h-16 w-32" fill="none" strokeWidth="3" strokeLinecap="round">
                <path d="M4 52 C40 48 70 36 116 8" className="stroke-series-1" />
                <path d="M4 52 C40 44 70 44 116 28" className="stroke-series-2" />
              </svg>
              <h2 className="text-lg font-semibold">No projection yet</h2>
              <p className="mt-1 max-w-sm text-sm text-neutral-500 dark:text-neutral-400">
                Enter your numbers and select Calculate, or try the example to see how it works.
              </p>
            </Card>
          ) : (
            <>
              <ResultsSummary input={projection.input} results={projection.results} />
              <Card className="rounded-xl p-4 shadow-sm sm:p-5">
                <Tabs defaultValue="chart">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <TabsList className="grid w-full grid-cols-2 sm:w-56">
                      <TabsTrigger value="chart">Chart</TabsTrigger>
                      <TabsTrigger value="table">Table</TabsTrigger>
                    </TabsList>
                    <ResultsActions results={projection.results} />
                  </div>
                  <TabsContent value="chart" className="mt-4">
                    <ProjectionChart results={projection.results} />
                  </TabsContent>
                  <TabsContent value="table" className="mt-4">
                    <ResultsTable results={projection.results} />
                  </TabsContent>
                </Tabs>
              </Card>
            </>
          )}
        </section>
      </main>
    </div>
  )
}
