"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { toCSV } from "@/lib/csv"
import type { YearlyResult } from "@/lib/projections"

export default function ResultsActions({ results }: { results: YearlyResult[] }) {
  const [message, setMessage] = useState("")

  useEffect(() => setMessage(""), [results])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setMessage("Link copied")
    } catch {
      setMessage("Couldn't copy. Copy the address bar instead.")
    }
  }

  const downloadCSV = () => {
    // The byte order mark helps Excel read the file as UTF-8
    const blob = new Blob(["﻿", toCSV(results)], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "thinkcapital-projection.csv"
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span role="status" className="text-sm text-neutral-500 dark:text-neutral-400">{message}</span>
      <Button variant="outline" size="sm" onClick={copyLink}>Copy link</Button>
      <Button variant="outline" size="sm" onClick={downloadCSV}>Download CSV</Button>
    </div>
  )
}
