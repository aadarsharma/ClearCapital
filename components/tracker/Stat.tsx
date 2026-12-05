import { Card } from "@/components/ui/card"

export default function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <Card className="rounded-xl p-4 shadow-sm">
      <div className="text-xs text-neutral-500 dark:text-neutral-400">{label}</div>
      <div className="mt-1 break-words text-xl font-semibold tracking-tight">{value}</div>
      {note && <div className="text-xs text-neutral-500 dark:text-neutral-400">{note}</div>}
    </Card>
  )
}

export const percent = (value: number | null) => (value === null ? "–" : `${(value * 100).toFixed(1)}%`)
