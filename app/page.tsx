"use client"

import { useCallback, useState } from 'react'
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import FinancialForm from '../components/FinancialForm'
import ResultsActions from '../components/ResultsActions'
import ResultsSummary from '../components/ResultsSummary'
import ResultsTable from '../components/ResultsTable'
import ProjectionChart from '../components/ProjectionChart'
import { calculateProjections, type ProjectionInput, type YearlyResult } from '@/lib/projections'

export default function Home() {
  const [results, setResults] = useState<YearlyResult[]>([])

  const handleCalculate = useCallback((input: ProjectionInput) => {
    setResults(calculateProjections(input))
  }, [])

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
          <h1 className="text-2xl font-semibold tracking-tight">ClearCapital</h1>
          <p className="text-sm text-neutral-500">Compare real estate and mutual fund investments over time</p>
        </div>
      </header>
      <main className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="p-5">
          <FinancialForm onSubmit={handleCalculate} />
        </Card>
        <section aria-label="Results" aria-live="polite" className="min-w-0 space-y-4">
          {results.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center">
              <h2 className="font-medium">No projection yet</h2>
              <p className="mt-1 max-w-sm text-sm text-neutral-500">
                Enter your numbers and select Calculate, or try the example to see how it works.
              </p>
            </div>
          ) : (
            <>
              <ResultsActions results={results} />
              <ResultsSummary results={results} />
              <Card className="p-4 sm:p-5">
                <Tabs defaultValue="chart">
                  <TabsList className="grid w-full grid-cols-2 sm:w-64">
                    <TabsTrigger value="chart">Chart</TabsTrigger>
                    <TabsTrigger value="table">Table</TabsTrigger>
                  </TabsList>
                  <TabsContent value="chart" className="mt-4">
                    <ProjectionChart results={results} />
                  </TabsContent>
                  <TabsContent value="table" className="mt-4">
                    <ResultsTable results={results} />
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
