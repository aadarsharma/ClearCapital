"use client"

import { useEffect } from "react"
import { Moon, Sun } from "lucide-react"
import { THEME_KEY } from "@/lib/theme"

const apply = (dark: boolean) => document.documentElement.classList.toggle("dark", dark)

export default function ThemeToggle() {
  // Follow the system setting until the visitor picks a theme
  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)")
    const follow = () => {
      try {
        if (localStorage.getItem(THEME_KEY)) return
      } catch {}
      apply(system.matches)
    }
    system.addEventListener("change", follow)
    return () => system.removeEventListener("change", follow)
  }, [])

  const toggle = () => {
    const dark = !document.documentElement.classList.contains("dark")
    apply(dark)
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light")
    } catch {
      // Storage can be blocked; the theme then lasts for this visit only
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <Moon aria-hidden="true" className="h-5 w-5 dark:hidden" />
      <Sun aria-hidden="true" className="hidden h-5 w-5 dark:block" />
    </button>
  )
}
