"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import { useState, type ReactNode } from "react";
import { EmptyState, Pagination, Select, cn } from "@avenue/ui";

export type Column<T> = {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Makes the column sortable. */
  sort?: (row: T) => string | number;
  className?: string;
};
export type Filter<T> = { id: string; label: string; options: string[]; match: (row: T, value: string) => boolean };

type Props<T> = {
  label: string;
  rows: T[];
  columns: Column<T>[];
  getId: (row: T) => string;
  /** Text a search looks through. */
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  filters?: Filter<T>[];
  tabs?: { label: string; match: (row: T) => boolean }[];
  /** Buttons shown once rows are selected. Without it there are no checkboxes. */
  bulk?: (ids: string[], clear: () => void) => ReactNode;
  initialSort?: { id: string; down: boolean };
  pageSize?: number;
  noun?: string;
};

/** Search, filters, tabs, sorting, selection and paging for every register. */
export function DataTable<T>({ label, rows, columns, getId, searchText, searchPlaceholder = "Search…", filters = [], tabs, bulk, initialSort, pageSize = 8, noun = "records" }: Props<T>) {
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [tab, setTab] = useState(0);
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);

  const term = query.trim().toLowerCase();
  const narrowed = rows.filter((row) => (!term || searchText?.(row).toLowerCase().includes(term)) && filters.every((f) => !chosen[f.id] || f.match(row, chosen[f.id]!)));
  const inTab = tabs ? narrowed.filter(tabs[tab]!.match) : narrowed;
  const by = columns.find((c) => c.id === sort?.id)?.sort;
  const sorted = by ? [...inTab].sort((a, b) => (sort!.down ? -1 : 1) * String(by(a)).localeCompare(String(by(b)), "en", { numeric: true })) : inTab;
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pages);
  const visible = sorted.slice((current - 1) * pageSize, current * pageSize);
  const chosenIds = selected.filter((id) => rows.some((row) => getId(row) === id));
  const allOnPage = visible.length > 0 && visible.every((row) => chosenIds.includes(getId(row)));
  const dirty = !!term || Object.values(chosen).some(Boolean);
  const reset = () => setPage(1);

  return (
    <div className="min-w-0">
      {(searchText || filters.length > 0) && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {searchText && (
            <span className="relative min-w-52 flex-1">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                aria-label={`Search ${label.toLowerCase()}`}
                placeholder={searchPlaceholder}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  reset();
                }}
                className="min-h-11 w-full rounded-md border border-line-strong/70 bg-white pl-10 pr-3 text-sm placeholder:text-muted focus:border-navy"
              />
            </span>
          )}
          {filters.map((filter) => (
            <Select
              key={filter.id}
              label={filter.label}
              hideLabel
              className="w-44 max-sm:flex-1"
              value={chosen[filter.id] ?? ""}
              onChange={(event) => {
                setChosen((c) => ({ ...c, [filter.id]: event.target.value }));
                reset();
              }}
            >
              <option value="">{`All ${filter.label.toLowerCase()}`}</option>
              {filter.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          ))}
          {dirty && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setChosen({});
                reset();
              }}
              className="min-h-11 px-2 text-sm font-semibold text-blue hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {tabs && (
        <div role="group" aria-label={`${label} views`} className="mb-3 flex gap-1 overflow-x-auto border-b border-line">
          {tabs.map((t, i) => (
            <button
              key={t.label}
              type="button"
              aria-pressed={i === tab}
              onClick={() => {
                setTab(i);
                reset();
              }}
              className={cn("flex min-h-11 items-center gap-2 whitespace-nowrap border-b-2 px-3 text-sm font-medium", i === tab ? "border-navy text-navy" : "border-transparent text-muted hover:text-ink")}
            >
              {t.label}
              <span className={cn("rounded-full px-2 text-xs", i === tab ? "bg-navy text-white" : "bg-ice-soft text-ink")}>{narrowed.filter(t.match).length}</span>
            </button>
          ))}
        </div>
      )}

      {bulk && chosenIds.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg bg-ice-soft px-3 py-2 text-sm">
          <span className="mr-1 font-semibold">{chosenIds.length} selected</span>
          {bulk(chosenIds, () => setSelected([]))}
          <button type="button" onClick={() => setSelected([])} className="min-h-9 px-2 font-semibold text-blue hover:underline">
            Clear selection
          </button>
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState icon={<Search aria-hidden="true" />} title={`No ${noun} to show`}>
          {dirty ? "Try a different search or clear the filters." : "There is nothing here yet."}
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-white">
          <div role="region" aria-label={`${label} table`} tabIndex={0} className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{label}</caption>
              <thead className="border-b border-line bg-canvas/60">
                <tr>
                  {bulk && (
                    <th scope="col" className="w-10 px-3">
                      <input
                        type="checkbox"
                        aria-label="Select all on this page"
                        checked={allOnPage}
                        onChange={() => setSelected(allOnPage ? chosenIds.filter((id) => !visible.some((r) => getId(r) === id)) : [...new Set([...chosenIds, ...visible.map(getId)])])}
                        className="size-4 accent-navy"
                      />
                    </th>
                  )}
                  {columns.map((column) => {
                    const active = sort?.id === column.id;
                    const Icon = !active ? ArrowUpDown : sort!.down ? ArrowDown : ArrowUp;
                    return (
                      <th key={column.id} scope="col" aria-sort={active ? (sort!.down ? "descending" : "ascending") : undefined} className={cn("px-2 py-2.5 text-[0.6875rem] font-semibold uppercase text-navy 2xl:whitespace-nowrap 2xl:px-3 2xl:tracking-wider", column.className)}>
                        {column.sort ? (
                          <button type="button" onClick={() => setSort({ id: column.id, down: active ? !sort!.down : false })} className="inline-flex min-h-6 items-center gap-1 text-left uppercase 2xl:tracking-wider">
                            {column.header}
                            <Icon aria-hidden="true" className={cn("size-3", !active && "text-muted")} />
                          </button>
                        ) : (
                          column.header
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((row) => {
                  const id = getId(row);
                  return (
                    <tr key={id} className="transition-colors hover:bg-ice-soft/60">
                      {bulk && (
                        <td className="px-3">
                          <input type="checkbox" aria-label={`Select ${searchText?.(row).split("|")[0] ?? id}`} checked={chosenIds.includes(id)} onChange={() => setSelected(chosenIds.includes(id) ? chosenIds.filter((x) => x !== id) : [...chosenIds, id])} className="size-4 accent-navy" />
                        </td>
                      )}
                      {columns.map((column) => (
                        <td key={column.id} className={cn("px-2 py-2.5 align-middle 2xl:px-3", column.className)}>
                          {column.cell(row)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2">
            <p role="status" className="text-xs text-muted">
              Showing {(current - 1) * pageSize + 1} to {(current - 1) * pageSize + visible.length} of {sorted.length} {noun}
            </p>
            <Pagination page={current} total={pages} onChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
}
