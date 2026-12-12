"use client";

import { useState, type CSSProperties } from "react";
import { cn } from "@avenue/ui";
import { CountUp, Reveal } from "@/components/ui/motion";

// Every chart here shows one series, so one hue carries magnitude and text stays in ink.
type Datum = { label: string; value: number; note?: string };

/** The same numbers as a table, for anyone who cannot read the chart. */
function TableView({ caption, data, unit }: { caption: string; data: Datum[]; unit: string }) {
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer font-semibold text-blue">View as table</summary>
      <table className="mt-2 w-full max-w-md text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-xs uppercase tracking-wider text-navy">
            <th scope="col" className="py-1">
              Item
            </th>
            <th scope="col" className="py-1 text-right">
              {unit}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {data.map((d) => (
            <tr key={d.label}>
              <th scope="row" className="py-1 font-normal">
                {d.label}
              </th>
              <td className="py-1 text-right font-medium tabular-nums">{d.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

export function BarList({ caption, data, unit }: { caption: string; data: Datum[]; unit: string }) {
  const most = Math.max(1, ...data.map((d) => d.value));
  return (
    <figure>
      <figcaption className="sr-only">{caption}</figcaption>
      <Reveal as="ul" aria-hidden="true" className="space-y-2">
        {data.map((d, i) => (
          <li key={d.label} style={{ "--i": i } as CSSProperties} title={`${d.label}: ${d.value} ${unit.toLowerCase()}`} className="grid grid-cols-[minmax(6rem,10rem)_1fr_4.5rem] items-center gap-3 rounded text-sm hover:bg-ice-soft">
            <span className="truncate">{d.label}</span>
            <span className="h-3">
              <span className="grow-x block h-full rounded-r bg-blue" style={{ width: `${(d.value / most) * 100}%` }} />
            </span>
            <span className="text-right font-semibold tabular-nums">
              <CountUp value={d.value} />
              {d.note && <span className="ml-1 text-xs font-normal text-muted">{d.note}</span>}
            </span>
          </li>
        ))}
      </Reveal>
      <TableView caption={caption} data={data} unit={unit} />
    </figure>
  );
}

export function ColumnChart({ caption, data, unit }: { caption: string; data: Datum[]; unit: string }) {
  const [active, setActive] = useState<number | null>(null);
  const most = Math.max(1, ...data.map((d) => d.value));
  const peak = data.findIndex((d) => d.value === most);
  return (
    <figure>
      <figcaption className="sr-only">{caption}</figcaption>
      <Reveal role="group" aria-label={caption} className="flex h-48 items-stretch gap-0.5 border-b border-line-strong/60">
        {data.map((d, i) => (
          <button
            key={d.label}
            type="button"
            aria-label={`${d.label}: ${d.value} ${unit.toLowerCase()}`}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            style={{ "--i": i } as CSSProperties}
            className="group relative flex min-w-0 flex-1 flex-col items-center justify-end"
          >
            {(active === i || (active === null && i === peak)) && (
              <span aria-hidden="true" className="arrive mb-1 whitespace-nowrap text-xs font-semibold tabular-nums">
                {d.value}
              </span>
            )}
            <span aria-hidden="true" className={cn("grow-y w-full max-w-9 rounded-t bg-blue", active === i && "bg-navy")} style={{ height: `${(d.value / most) * 85}%` }} />
          </button>
        ))}
      </Reveal>
      <div aria-hidden="true" className="mt-1 flex gap-0.5 text-[0.6875rem] text-muted">
        {data.map((d) => (
          <span key={d.label} className="min-w-0 flex-1 truncate text-center">
            {d.label}
          </span>
        ))}
      </div>
      <TableView caption={caption} data={data} unit={unit} />
    </figure>
  );
}
