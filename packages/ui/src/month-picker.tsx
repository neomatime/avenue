"use client";

import * as Popover from "@radix-ui/react-popover";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { cn } from "./cn";
import { Field, control, describe, type FieldMeta } from "./field";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const arrow = "inline-flex size-10 items-center justify-center rounded-md hover:bg-ice-soft disabled:opacity-40";

type Props = FieldMeta & {
  className?: string;
  id: string;
  /** "YYYY-MM" or "". */
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  minYear?: number;
  maxYear?: number;
};

/** Month-and-year calendar in the AVENUE design. */
export function MonthPicker({ id, label, error, hint, optional, className, value, onChange, required, placeholder = "Select month", minYear = 1990, maxYear = 2036 }: Props) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(0);
  const selectedYear = Number(value.slice(0, 4));
  const text = value ? `${months[Number(value.slice(5, 7)) - 1]} ${selectedYear}` : placeholder;

  const choose = (next: string) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <Field {...{ label, error, hint, optional, className }} id={id} required={required}>
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          if (next) setYear(selectedYear || Math.min(new Date().getFullYear(), maxYear));
          setOpen(next);
        }}
      >
        <Popover.Trigger
          id={id}
          type="button"
          aria-label={`${label}: ${text}`}
          aria-invalid={!!error}
          aria-describedby={describe(id, error, hint)}
          className={cn(control, "flex cursor-pointer items-center justify-between gap-2 px-3.5 text-left", !value && "text-muted")}
        >
          {text}
          <Calendar aria-hidden="true" className="size-4 shrink-0 text-ink" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content aria-label={`Choose ${label.toLowerCase()}`} sideOffset={6} align="start" collisionPadding={8} className="z-[60] w-64 animate-menu rounded-lg border border-line bg-white p-3 text-ink shadow-raised">
            <div className="mb-2 flex items-center justify-between">
              <button type="button" aria-label="Previous year" disabled={year <= minYear} onClick={() => setYear(year - 1)} className={arrow}>
                <ChevronLeft aria-hidden="true" className="size-4" />
              </button>
              <span aria-live="polite" className="text-sm font-semibold">
                {year}
              </span>
              <button type="button" aria-label="Next year" disabled={year >= maxYear} onClick={() => setYear(year + 1)} className={arrow}>
                <ChevronRight aria-hidden="true" className="size-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {months.map((month, i) => {
                const next = `${year}-${String(i + 1).padStart(2, "0")}`;
                return (
                  <button
                    key={month}
                    type="button"
                    aria-pressed={next === value}
                    aria-label={`${month} ${year}`}
                    onClick={() => choose(next)}
                    className={cn("min-h-10 rounded-md text-sm transition-colors", next === value ? "bg-navy text-white" : "hover:bg-ice-soft")}
                  >
                    {month}
                  </button>
                );
              })}
            </div>
            {!required && value && (
              <button type="button" onClick={() => choose("")} className="mt-2 min-h-9 w-full rounded-md text-sm font-semibold text-blue hover:bg-ice-soft">
                Clear
              </button>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </Field>
  );
}
