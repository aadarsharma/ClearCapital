"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ProjectionInput } from "@/lib/projections";

interface FinancialFormProps {
  onSubmit: (data: ProjectionInput) => void;
}

const EMPTY = {
  principal: "",
  years: "",
  appreciationRates: "",
  cagr: "",
  inflationRates: "",
  monthlyContribution: "",
  stepUpRate: "",
  withdrawal: "",
};

const EXAMPLE: typeof EMPTY = {
  principal: "1000000",
  years: "15",
  appreciationRates: "6",
  cagr: "11",
  inflationRates: "6",
  monthlyContribution: "10000",
  stepUpRate: "5",
  withdrawal: "200000",
};

type FieldName = keyof typeof EMPTY;

interface Field {
  name: FieldName;
  label: string;
  unit: string;
  placeholder: string;
  hint?: string;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
}

const amount = { type: "number", min: 0, step: "any", inputMode: "decimal" as const };
const percent = { type: "number", step: "any" };
const rateList = {
  type: "text",
  // One number, or several separated by commas
  pattern: "\\s*-?\\d+(\\.\\d+)?(\\s*,\\s*-?\\d+(\\.\\d+)?)*\\s*,?\\s*",
  title: "Enter a number, or numbers separated by commas",
};

const SECTIONS: { title: string; fields: Field[] }[] = [
  {
    title: "Starting point",
    fields: [
      { name: "principal", label: "Principal", unit: "₹", placeholder: "0", inputProps: amount },
      {
        name: "years",
        label: "Duration",
        unit: "years",
        placeholder: "15",
        inputProps: { type: "number", min: 1, max: 100, step: 1, required: true },
      },
    ],
  },
  {
    title: "Rates",
    fields: [
      {
        name: "appreciationRates",
        label: "Real estate appreciation",
        unit: "% a year",
        placeholder: "6, 5.5, 7",
        hint: "One rate per year, comma separated. The last one repeats.",
        inputProps: rateList,
      },
      { name: "cagr", label: "Mutual fund CAGR", unit: "% a year", placeholder: "11", inputProps: percent },
      {
        name: "inflationRates",
        label: "Inflation",
        unit: "% a year",
        placeholder: "6",
        hint: "Also accepts a comma separated list.",
        inputProps: rateList,
      },
    ],
  },
  {
    title: "Cash flows",
    fields: [
      { name: "monthlyContribution", label: "Monthly contribution", unit: "₹", placeholder: "0", inputProps: amount },
      { name: "stepUpRate", label: "Yearly step-up", unit: "%", placeholder: "0", inputProps: percent },
      {
        name: "withdrawal",
        label: "Annual withdrawal",
        unit: "₹",
        placeholder: "0",
        hint: "In today's money. Taken from the mutual fund only.",
        inputProps: amount,
      },
    ],
  },
];

const toNumber = (value: string) => parseFloat(value) || 0;

const toRates = (value: string) =>
  value
    .split(",")
    .filter((rate) => rate.trim() !== "")
    .map(toNumber);

export default function FinancialForm({ onSubmit }: FinancialFormProps) {
  const [values, setValues] = useState(EMPTY);

  const submit = (data: typeof EMPTY) =>
    onSubmit({
      principal: toNumber(data.principal),
      years: toNumber(data.years),
      appreciationRates: toRates(data.appreciationRates),
      cagr: toNumber(data.cagr),
      inflationRates: toRates(data.inflationRates),
      monthlyContribution: toNumber(data.monthlyContribution),
      stepUpRate: toNumber(data.stepUpRate),
      withdrawal: toNumber(data.withdrawal),
    });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(values);
      }}
      className="space-y-6"
    >
      {SECTIONS.map((section) => (
        <fieldset key={section.title} className="space-y-3">
          <legend className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500">
            {section.title}
          </legend>
          {section.fields.map((field) => (
            <div key={field.name} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <Label htmlFor={field.name}>{field.label}</Label>
                <span className="text-xs text-neutral-500">{field.unit}</span>
              </div>
              <Input
                id={field.name}
                value={values[field.name]}
                onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
                placeholder={field.placeholder}
                aria-describedby={field.hint ? `${field.name}-hint` : undefined}
                {...field.inputProps}
              />
              {field.hint && (
                <p id={`${field.name}-hint`} className="text-xs text-neutral-500">
                  {field.hint}
                </p>
              )}
            </div>
          ))}
        </fieldset>
      ))}
      <div className="space-y-2">
        <Button type="submit" className="w-full">Calculate</Button>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => {
              setValues(EXAMPLE);
              submit(EXAMPLE);
            }}
          >
            Try an example
          </Button>
          <Button type="button" variant="ghost" onClick={() => setValues(EMPTY)}>
            Clear
          </Button>
        </div>
      </div>
    </form>
  );
}
