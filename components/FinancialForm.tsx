"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EMPTY_FORM, RATE_LIMITS, RATE_LIST_PATTERN, fromQuery, isValidForm, rateRangeError, toInput, toQuery, type FormValues } from "@/lib/form";
import type { ProjectionInput } from "@/lib/projections";
import { cn } from "@/lib/utils";

interface FinancialFormProps {
  onSubmit: (data: ProjectionInput) => void;
  onClear: () => void;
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
const percent = (limit: { min: number; max: number }) => ({ type: "number", step: "any", ...limit });
const share = { type: "number", min: 0, max: 100, step: "any" };
const rateList = {
  type: "text",
  pattern: RATE_LIST_PATTERN,
  title: "Enter a number, or numbers separated by commas",
};

const SECTIONS: { title: string; optional?: boolean; fields: Field[] }[] = [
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
        label: "Property appreciation",
        unit: "% / yr",
        placeholder: "6, 5.5, 7",
        hint: "One rate per year, comma separated. The last one repeats.",
        inputProps: rateList,
      },
      {
        name: "cagr",
        label: "Mutual fund CAGR",
        unit: "% / yr",
        placeholder: "11",
        hint: "Average yearly return.",
        inputProps: percent(RATE_LIMITS.cagr),
      },
      {
        name: "inflationRates",
        label: "Inflation",
        unit: "% / yr",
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
      { name: "stepUpRate", label: "Yearly step-up", unit: "%", placeholder: "0", inputProps: percent(RATE_LIMITS.stepUpRate) },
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
  {
    title: "Rent and taxes",
    optional: true,
    fields: [
      {
        name: "rentalYield",
        label: "Rental yield",
        unit: "% / yr",
        placeholder: "0",
        hint: "After upkeep and vacancies. Reinvested after tax.",
        inputProps: share,
      },
      { name: "rentalTaxRate", label: "Tax on rent", unit: "%", placeholder: "0", inputProps: share },
      { name: "realEstateTaxRate", label: "Property gains tax", unit: "%", placeholder: "0", inputProps: share },
      {
        name: "mutualFundTaxRate",
        label: "Fund gains tax",
        unit: "%",
        placeholder: "0",
        hint: "Flat rates. Check the rates that apply to you.",
        inputProps: share,
      },
    ],
  },
];

const hasOptionalValues = (values: FormValues) =>
  SECTIONS.some((section) => section.optional && section.fields.some((field) => values[field.name] !== ""));

export default function FinancialForm({ onSubmit, onClear }: FinancialFormProps) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [showOptional, setShowOptional] = useState(false);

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
    setShowOptional(hasOptionalValues(shared));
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
      {SECTIONS.map((section) => {
        const fields = (
          <div className="grid grid-cols-2 gap-x-3 gap-y-4">
            {section.fields.map((field) => (
              <div key={field.name} className={cn("flex flex-col gap-1.5", field.hint && "col-span-2")}>
                <Label htmlFor={field.name} className="text-neutral-700 dark:text-neutral-300">{field.label}</Label>
                <div className="relative mt-auto">
                  <Input
                    id={field.name}
                    // A callback ref also covers values set by a link or the example
                    ref={(input) => {
                      if (field.name === "appreciationRates" || field.name === "inflationRates") {
                        input?.setCustomValidity(rateRangeError(values[field.name], RATE_LIMITS[field.name]));
                      }
                    }}
                    className={cn("tabular-nums", field.unit === "₹" ? "pl-7" : "pr-14")}
                    value={values[field.name]}
                    onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
                    placeholder={field.placeholder}
                    aria-describedby={field.hint ? `${field.name}-hint` : undefined}
                    {...field.inputProps}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute top-1/2 -translate-y-1/2 text-xs text-neutral-400 dark:text-neutral-500",
                      field.unit === "₹" ? "left-3" : "right-3"
                    )}
                  >
                    {field.unit}
                  </span>
                </div>
                {field.hint && (
                  <p id={`${field.name}-hint`} className="text-xs text-neutral-500 dark:text-neutral-400">{field.hint}</p>
                )}
              </div>
            ))}
          </div>
        );
        const heading = "text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400";

        return section.optional ? (
          <details
            key={section.title}
            open={showOptional}
            onToggle={(e) => setShowOptional(e.currentTarget.open)}
            // Open before the browser tries to focus an invalid field inside
            onInvalidCapture={(e) => {
              e.currentTarget.open = true;
            }}
            className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-3"
          >
            <summary className={cn(heading, "cursor-pointer select-none")}>
              {section.title} <span className="font-normal normal-case tracking-normal">(optional)</span>
            </summary>
            <div className="pt-4">{fields}</div>
          </details>
        ) : (
          <fieldset key={section.title}>
            <legend className={cn(heading, "mb-3")}>{section.title}</legend>
            {fields}
          </fieldset>
        );
      })}
      <label className="flex items-start gap-2 text-sm">
        <input
          id="withdrawFromRealEstate"
          type="checkbox"
          className="mt-0.5 h-4 w-4 accent-neutral-900 dark:accent-emerald-500"
          checked={values.withdrawFromRealEstate === "1"}
          onChange={(e) => setValues({ ...values, withdrawFromRealEstate: e.target.checked ? "1" : "" })}
        />
        <span>
          Also withdraw from real estate
          <span className="block text-xs text-neutral-500 dark:text-neutral-400">
            Compares like with like, as if part of the property could be sold each year.
          </span>
        </span>
      </label>
      <div className="space-y-2">
        <Button type="submit" size="lg" className="w-full bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-700 dark:text-white dark:hover:bg-emerald-600">Calculate</Button>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => {
              setValues(EXAMPLE);
              setShowOptional(true);
              submit(EXAMPLE);
            }}
          >
            Try an example
          </Button>
          <Button type="button" variant="ghost" onClick={() => {
              setValues(EMPTY_FORM);
              setShowOptional(false);
              // Drop the inputs from the address bar so a reload stays empty
              window.history.replaceState(null, "", window.location.pathname);
              onClear();
            }}>
            Clear
          </Button>
        </div>
      </div>
    </form>
  );
}
