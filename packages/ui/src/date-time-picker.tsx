"use client";

import * as Popover from "@radix-ui/react-popover";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "./cn";
import { Field, control, describe, type FieldMeta } from "./field";

// Dates are "YYYY-MM-DD" strings handled in UTC, so no time zone can shift the day.
const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (iso: string, days: number) => toIso(new Date(toDate(iso).getTime() + days * 86_400_000));
/** Same day in another month, or that month's last day when it is shorter. */
const addMonths = (iso: string, months: number) => {
  const date = toDate(iso);
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months + 1, 0));
  last.setUTCDate(Math.min(date.getUTCDate(), last.getUTCDate()));
  return toIso(last);
};
/** Monday = 0. */
const weekday = (iso: string) => (toDate(iso).getUTCDay() + 6) % 7;
const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" });
  return (iso: string) => formatter.format(toDate(iso));
};
const long = format({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
const short = format({ weekday: "short", day: "numeric", month: "short", year: "numeric" });
const heading = format({ month: "long", year: "numeric" });

const arrow = "inline-flex size-10 items-center justify-center rounded-md transition-colors hover:bg-ice-soft disabled:opacity-40 disabled:hover:bg-transparent";

type Props = FieldMeta & {
  className?: string;
  id: string;
  /** "YYYY-MM-DD" or "". */
  date: string;
  /** "HH:mm" or "". */
  time: string;
  onChange: (date: string, time: string) => void;
  /** The times on offer, in order. */
  times: string[];
  isTimeUnavailable?: (date: string, time: string) => boolean;
  min: string;
  max: string;
  /** Days inside the range that still cannot be chosen. */
  isUnavailable?: (iso: string) => boolean;
  required?: boolean;
  placeholder?: string;
};

/** Date and time picker in the AVENUE design, with full keyboard support. Choose a day, then a time. */
export function DateTimePicker({ id, label, error, hint, optional, className, date, time, onChange, times, isTimeUnavailable, min, max, isUnavailable, required, placeholder = "Select date and time" }: Props) {
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(min);
  const grid = useRef<HTMLTableElement>(null);
  const moved = useRef(false);
  const slots = useRef<HTMLDivElement>(null);
  const slotBlocked = (day: string, slot: string) => !!isTimeUnavailable?.(day, slot);
  const tabSlot = time && !slotBlocked(date, time) ? time : times.find((slot) => !slotBlocked(date, slot));
  // With no times on offer it is a date picker.
  const dateOnly = times.length === 0;
  const text = !date ? placeholder : dateOnly ? short(date) : `${short(date)} ${time ? `at ${time}` : "· choose a time"}`;
  const spoken = !date ? placeholder : dateOnly ? long(date) : `${long(date)}${time ? ` at ${time}` : ", no time yet"}`;

  const onSlotKeyDown = (event: KeyboardEvent) => {
    const buttons = [...(slots.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = { ArrowLeft: at - 1, ArrowUp: at - 1, ArrowRight: at + 1, ArrowDown: at + 1, Home: 0, End: buttons.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    buttons[Math.max(0, Math.min(next, buttons.length - 1))]?.focus();
  };

  const clamp = (iso: string) => (iso < min ? min : iso > max ? max : iso);
  const blocked = (iso: string) => iso < min || iso > max || !!isUnavailable?.(iso);
  const month = focused.slice(0, 7);
  const first = `${month}-01`;
  const days = toDate(addDays(addMonths(first, 1), -1)).getUTCDate();
  const cells = [...Array<null>(weekday(first)).fill(null), ...Array.from({ length: days }, (_, i) => addDays(first, i))];
  const weeks = Array.from({ length: Math.ceil(cells.length / 7) }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  // Move focus only after keyboard navigation, so the arrows keep it while changing month.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus();
  }, [focused]);

  const onKeyDown = (event: KeyboardEvent) => {
    const next = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => addDays(focused, -weekday(focused)),
      End: () => addDays(focused, 6 - weekday(focused)),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
    }[event.key];
    if (!next) return;
    event.preventDefault();
    moved.current = true;
    setFocused(clamp(next()));
  };

  return (
    <Field {...{ label, error, hint, optional, className }} id={id} required={required}>
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          if (next) {
            let start = clamp(date || min);
            while (start < max && blocked(start)) start = addDays(start, 1);
            setFocused(start);
          }
          setOpen(next);
        }}
      >
        <Popover.Trigger
          id={id}
          type="button"
          aria-label={`${label}: ${spoken}`}
          aria-invalid={!!error}
          aria-describedby={describe(id, error, hint)}
          className={cn(control, "flex cursor-pointer items-center justify-between gap-2 px-3.5 text-left", !date && "text-muted")}
        >
          {text}
          <Calendar aria-hidden="true" className="size-4 shrink-0 text-ink" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            aria-label={`Choose ${label.toLowerCase()}`}
            sideOffset={6}
            align="start"
            collisionPadding={8}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
            }}
            className={cn("z-[60] max-h-[var(--radix-popover-content-available-height)] w-[19rem] animate-menu overflow-y-auto rounded-lg border border-line bg-white p-3 text-ink shadow-raised", !dateOnly && "sm:w-[27rem]")}
          >
            <div className="sm:flex sm:gap-3">
            <div className="sm:w-[17.5rem]">
            <div className="mb-1 flex items-center justify-between">
              <button type="button" aria-label="Previous month" disabled={month <= min.slice(0, 7)} onClick={() => setFocused(clamp(addMonths(focused, -1)))} className={arrow}>
                <ChevronLeft aria-hidden="true" className="size-4" />
              </button>
              <span aria-live="polite" className="text-sm font-semibold">
                {heading(first)}
              </span>
              <button type="button" aria-label="Next month" disabled={month >= max.slice(0, 7)} onClick={() => setFocused(clamp(addMonths(focused, 1)))} className={arrow}>
                <ChevronRight aria-hidden="true" className="size-4" />
              </button>
            </div>
            <table ref={grid} role="grid" aria-label={heading(first)} onKeyDown={onKeyDown} className="w-full border-collapse text-center text-sm">
              <thead>
                <tr>
                  {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
                    <th key={day} scope="col" abbr={day} className="h-8 w-10 text-xs font-medium text-muted">
                      {day.slice(0, 2)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeks.map((week, i) => (
                  <tr key={i}>
                    {week.map((iso, j) =>
                      iso ? (
                        <td key={iso} aria-selected={iso === date} className="p-0">
                          <button
                            type="button"
                            data-date={iso}
                            tabIndex={iso === focused ? 0 : -1}
                            // Not `disabled`, so arrow keys can still travel across these days.
                            aria-disabled={blocked(iso) || undefined}
                            aria-label={long(iso)}
                            onClick={() => {
                              if (blocked(iso)) return;
                              setFocused(iso);
                              // Keep the chosen time if the new day still offers it.
                              onChange(iso, time && !slotBlocked(iso, time) ? time : "");
                              if (dateOnly) return setOpen(false);
                              requestAnimationFrame(() => slots.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus());
                            }}
                            className={cn("size-10 rounded-md transition-colors", iso === date ? "bg-navy text-white" : blocked(iso) ? "cursor-not-allowed text-muted/50 line-through" : "font-medium hover:bg-ice")}
                          >
                            {Number(iso.slice(8))}
                          </button>
                        </td>
                      ) : (
                        <td key={j} className="p-0" />
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            {!dateOnly && (
            <div className="mt-3 border-t border-line pt-3 sm:mt-0 sm:flex sm:flex-1 sm:flex-col sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
              <p id={`${id}-times`} className="mb-2 text-sm font-semibold sm:flex sm:h-10 sm:items-center">
                Time
              </p>
              {date ? (
                <div ref={slots} role="group" aria-labelledby={`${id}-times`} onKeyDown={onSlotKeyDown} className="grid grid-cols-4 gap-1 sm:max-h-64 sm:grid-cols-1 sm:overflow-y-auto">
                  {times.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      tabIndex={slot === tabSlot ? 0 : -1}
                      disabled={slotBlocked(date, slot)}
                      aria-pressed={slot === time}
                      onClick={() => {
                        onChange(date, slot);
                        setOpen(false);
                      }}
                      className={cn("min-h-10 shrink-0 rounded-md border text-sm transition-colors disabled:text-muted/50 disabled:line-through", slot === time ? "border-navy bg-navy text-white" : "border-line enabled:hover:bg-ice")}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">Choose a date first.</p>
              )}
            </div>
            )}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </Field>
  );
}

/** The same calendar for a date on its own. */
export function DatePicker({ value, onChange, placeholder = "Select date", ...props }: Omit<Props, "date" | "time" | "onChange" | "times" | "isTimeUnavailable"> & { value: string; onChange: (date: string) => void }) {
  return <DateTimePicker {...props} placeholder={placeholder} date={value} time="" times={[]} onChange={onChange} />;
}
