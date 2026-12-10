import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "./cn";

/** 1 … 4 5 6 … 9 */
export function pageList(page: number, total: number): (number | "…")[] {
  const keep = [...new Set([1, page - 1, page, page + 1, total])].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  return keep.flatMap((n, i) => (i && n - keep[i - 1]! > 1 ? (["…", n] as const) : [n]));
}

export function Pagination({ page, total, onChange }: { page: number; total: number; onChange: (page: number) => void }) {
  if (total <= 1) return null;
  const button = "inline-flex size-10 items-center justify-center rounded-md text-sm font-medium disabled:opacity-40";
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1">
      <button type="button" className={cn(button, "border border-line bg-white")} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <ChevronLeft aria-hidden="true" className="size-4" />
      </button>
      {pageList(page, total).map((item, i) =>
        item === "…" ? (
          <span key={`gap-${i}`} className="px-1">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-current={item === page ? "page" : undefined}
            aria-label={`Page ${item}`}
            className={cn(button, item === page ? "bg-navy text-white" : "hover:bg-ice-soft")}
            onClick={() => onChange(item)}
          >
            {item}
          </button>
        ),
      )}
      <button type="button" className={cn(button, "border border-line bg-white")} disabled={page === total} onClick={() => onChange(page + 1)} aria-label="Next page">
        <ChevronRight aria-hidden="true" className="size-4" />
      </button>
    </nav>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; label: string }[]; value: T; onChange: (id: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex gap-6 overflow-x-auto border-b border-line">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={tab.id === value}
          onClick={() => onChange(tab.id)}
          className={cn("min-h-11 whitespace-nowrap border-b-2 text-sm font-medium", tab.id === value ? "border-blue text-blue" : "border-transparent text-muted hover:text-ink")}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
