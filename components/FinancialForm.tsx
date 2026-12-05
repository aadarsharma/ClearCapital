"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EMPTY_FORM, RATE_LIST_PATTERN, fromQuery, isValidForm, toInput, toQuery, type FormValues } from "@/lib/form";
import type { ProjectionInput } from "@/lib/projections";

interface FinancialFormProps {
  onSubmit: (data: ProjectionInput) => void;
}

const EXAMPLE: FormValues = {
  principal: "1000000",
  years: "15",
  appreciationRates: "6",
  cagr: "11",
  inflationRates: "6",
  monthlyContribution: "10000",
  stepUpRate: "5",
  withdrawal: "200000",
  withdrawFromRealEstate: "",
  rentalYield: "3",
  rentalTaxRate: "30",
  realEstateTaxRate: "12.5",
  mutualFundTaxRate: "12.5",
};

type FieldName = Exclude<keyof FormValues, "withdrawFromRealEstate">;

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
const share = { type: "number", min: 0, max: 100, step: "any" };
const rateList = {
  type: "text",
  pattern: RATE_LIST_PATTERN,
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
    title: "Rental income",
    fields: [
      {
        name: "rentalYield",
        label: "Rental yield",
        unit: "% of value a year",
        placeholder: "0",
        hint: "After upkeep and vacancies. Reinvested after tax.",
        inputProps: share,
      },
    ],
  },
  {
    title: "Taxes",
    fields: [
      { name: "rentalTaxRate", label: "Tax on rent", unit: "%", placeholder: "0", inputProps: share },
      { name: "realEstateTaxRate", label: "Real estate capital gains", unit: "%", placeholder: "0", inputProps: share },
      {
        name: "mutualFundTaxRate",
        label: "Mutual fund capital gains",
        unit: "%",
        placeholder: "0",
        hint: "Flat rates. Check the rates that apply to you.",
        inputProps: share,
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
        hint: "In today's money, received after tax. Taken from the mutual fund.",
        inputProps: amount,
      },
    ],
  },
];

export default function FinancialForm({ onSubmit }: FinancialFormProps) {
  const [values, setValues] = useState(EMPTY_FORM);

  const submit = useCallback(
    (data: FormValues) => {
      // Keep the address bar in step with the results so the link can be shared
      window.history.replaceState(null, "", `?${toQuery(data)}`);
      onSubmit(toInput(data));
    },
    [onSubmit]
  );

  // Restore inputs from a shared link
  useEffect(() => {
    const shared = fromQuery(window.location.search);
    if (!shared) return;
    setValues(shared);
    if (isValidForm(shared)) onSubmit(toInput(shared));
  }, [onSubmit]);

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
      <label className="flex items-start gap-2 text-sm">
        <input
          id="withdrawFromRealEstate"
          type="checkbox"
          className="mt-0.5 h-4 w-4 accent-neutral-900"
          checked={values.withdrawFromRealEstate === "1"}
          onChange={(e) => setValues({ ...values, withdrawFromRealEstate: e.target.checked ? "1" : "" })}
        />
        <span>
          Also withdraw from real estate
          <span className="block text-xs text-neutral-500">
            Compares like with like, as if part of the property could be sold each year.
          </span>
        </span>
      </label>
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
          <Button type="button" variant="ghost" onClick={() => setValues(EMPTY_FORM)}>
            Clear
          </Button>
        </div>
      </div>
    </form>
  );
}
