"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from "recharts";
import { formatINR, formatINRCompact } from "@/lib/format";
import type { YearlyResult } from "@/lib/projections";

const SERIES = [
  { key: "realEstateValueWithAppreciation", label: "Real estate", color: "#2a78d6", swatch: "bg-series-1" },
  { key: "mutualFundValueAfterWithdrawal", label: "Mutual fund (after withdrawals)", color: "#eb6834", swatch: "bg-series-2" },
];

function ChartTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs shadow-lg">
      <div className="mb-1 font-medium">Year {label}</div>
      {SERIES.map((series) => (
        <div key={series.key} className="flex items-center gap-2 py-0.5">
          <span className={`h-2 w-2 rounded-full ${series.swatch}`} />
          <span className="text-neutral-500">{series.label}</span>
          <span className="ml-auto pl-3 font-medium tabular-nums">
            {formatINR(payload[0].payload[series.key])}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function ProjectionChart({ results }: { results: YearlyResult[] }) {
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-600">
        {SERIES.map((series) => (
          <div key={series.key} className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${series.swatch}`} />
            {series.label}
          </div>
        ))}
      </div>
      <div className="h-72 sm:h-96">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={results} margin={{ top: 8, right: 12, left: 0, bottom: 20 }}>
            <CartesianGrid stroke="#eeeeee" vertical={false} />
            <XAxis
              dataKey="year"
              tick={{ fill: "#737373", fontSize: 12 }}
              stroke="#d4d4d4"
              tickLine={false}
              minTickGap={15}
              label={{ value: "Year", position: "bottom", offset: 0, fill: "#737373", fontSize: 12 }}
            />
            <YAxis
              width={64}
              tick={{ fill: "#737373", fontSize: 12 }}
              tickFormatter={formatINRCompact}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#a3a3a3" }} />
            {SERIES.map((series) => (
              <Line
                key={series.key}
                type="monotone"
                dataKey={series.key}
                name={series.label}
                stroke={series.color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
