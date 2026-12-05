"use client";

import { useState } from "react";
import { CartesianGrid, Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from "recharts";
import { formatINR, formatINRCompact } from "@/lib/format";
import type { YearlyResult } from "@/lib/projections";

const SERIES = [
  { key: "realEstate", label: "Real estate", color: "#2a78d6", swatch: "bg-series-1" },
  { key: "mutualFund", label: "Mutual fund (after withdrawals)", color: "#eb6834", swatch: "bg-series-2" },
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

function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (value: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex items-center gap-2">
      <input type="checkbox" className="h-4 w-4 accent-neutral-900" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {children}
    </label>
  );
}

export default function ProjectionChart({ results }: { results: YearlyResult[] }) {
  const [todaysMoney, setTodaysMoney] = useState(false);
  const [afterTax, setAfterTax] = useState(false);
  const data = results.map((row) => {
    const divisor = todaysMoney ? row.inflationFactor : 1;
    return {
      year: row.year,
      realEstate: (afterTax ? row.realEstateAfterTaxValue : row.realEstateValueWithAppreciation) / divisor,
      mutualFund: (afterTax ? row.mutualFundAfterTaxValue : row.mutualFundValueAfterWithdrawal) / divisor,
    };
  });

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <Toggle checked={todaysMoney} onChange={setTodaysMoney}>
          Show in today&apos;s money (adjusted for inflation)
        </Toggle>
        <Toggle checked={afterTax} onChange={setAfterTax}>
          After tax if sold
        </Toggle>
      </div>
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
          <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 20 }}>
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
              <Area
                key={series.key}
                type="monotone"
                dataKey={series.key}
                name={series.label}
                stroke={series.color}
                strokeWidth={2.5}
                fill={series.color}
                fillOpacity={0.08}
                dot={false}
                activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
