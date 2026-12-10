"use client";

import { Checkbox, EmptyState, Input, Overlay, Pagination, Select, Skeleton, Tooltip, buttonClass, cn } from "@avenue/ui";
import { Briefcase, ChevronDown, Layers, LayoutGrid, List, MapPin, Search, SearchX, SlidersHorizontal } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { OpportunityCard, type CardLayout } from "@/components/opportunities/opportunity-card";
import { categories, categoryName } from "@/lib/mock-data/categories";
import { employmentTypes, experienceLevels, workArrangements } from "@/lib/mock-data/opportunities";
import type { Opportunity } from "@/lib/mock-data/types";
import { MAIN_LOCATIONS, countFacet, facets, paginate, parseQuery, search, toSearchParams, type Facet, type Query, type Sort } from "./query";

const facetOptions: Record<Facet, { title: string; values: string[]; label?: (v: string) => string }> = {
  category: { title: "Category", values: categories.map((c) => c.slug), label: categoryName },
  location: { title: "Location", values: [...MAIN_LOCATIONS, "Other"] },
  type: { title: "Employment Type", values: employmentTypes },
  level: { title: "Experience Level", values: experienceLevels },
  arrangement: { title: "Work Arrangement", values: workArrangements },
};

const sortLabels: Record<Sort, string> = { relevance: "Most Relevant", newest: "Most Recent", closing: "Closing Soonest" };

type Props = {
  items: Opportunity[];
  layout?: CardLayout;
  /** e.g. "Opportunities" — rendered after the result count. */
  noun?: string;
  heading?: string;
  searchLabel?: string;
  /** The facet already fixed by the page (category pages). */
  hideFacet?: Facet;
  /** Second and third selects in the search bar. */
  barFacets?: Facet[];
  defaultSort?: Sort;
  pageSize?: number;
};

function Filters({ items, query, hideFacet, onToggle, onClear }: { items: Opportunity[]; query: Query; hideFacet?: Facet; onToggle: (facet: Facet, value: string) => void; onClear: () => void }) {
  const shown = facets.filter((f) => f !== hideFacet);
  return (
    <div>
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <h2 className="text-xl">Refine Results</h2>
        <button type="button" onClick={onClear} className="min-h-8 text-sm font-medium text-blue hover:underline">
          Clear All
        </button>
      </div>
      {shown.map((facet, i) => {
        const { title, values, label = (v: string) => v } = facetOptions[facet];
        return (
          <details key={facet} open={i === 0 || query[facet].length > 0} className="group border-b border-line last:border-0">
            <summary className="flex min-h-12 cursor-pointer items-center justify-between text-sm font-semibold [&::-webkit-details-marker]:hidden">
              {title}
              <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
            </summary>
            <fieldset className="space-y-2 pb-4 pt-1.5">
              <legend className="sr-only">{title}</legend>
              {values.map((value) => (
                <Checkbox key={value} name={`${facet}-${value}`} checked={query[facet].includes(value)} onChange={() => onToggle(facet, value)}>
                  {label(value)} <span className="text-muted">({countFacet(items, facet, value)})</span>
                </Checkbox>
              ))}
            </fieldset>
          </details>
        );
      })}
    </div>
  );
}

function ExplorerView({ items, layout = "row", noun = "Opportunities", heading, searchLabel = "Search by job title, keyword or skill", hideFacet, barFacets = ["location"], defaultSort = "newest", pageSize = 6 }: Props) {
  const pathname = usePathname();
  const params = useSearchParams();
  const query = parseQuery(new URLSearchParams(params.toString()), defaultSort);
  const results = search(items, query);
  const page = paginate(results, query.page, pageSize);
  const [grid, setGrid] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const activeCount = facets.reduce((n, f) => n + query[f].length, 0);

  const update = (patch: Partial<Query>) => {
    const next = toSearchParams({ ...query, page: 1, ...patch }, defaultSort).toString();
    // Native history keeps filtering instant; Next syncs useSearchParams from it.
    window.history.replaceState(null, "", next ? `${pathname}?${next}` : pathname);
  };
  const toggle = (facet: Facet, value: string) =>
    update({ [facet]: query[facet].includes(value) ? query[facet].filter((v) => v !== value) : [...query[facet], value] });
  const clear = () => update({ q: "", category: [], location: [], type: [], level: [], arrangement: [] });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    update({ q: String(new FormData(event.currentTarget).get("q") ?? "").trim() });
  };

  const filters = <Filters items={items} query={query} hideFacet={hideFacet} onToggle={toggle} onClear={clear} />;
  const count = `${results.length} ${results.length === 1 ? noun.replace(/ies$/, "y") : noun}`;
  const barIcon = { category: <Layers />, location: <MapPin />, type: <Briefcase />, level: <Briefcase />, arrangement: <Briefcase /> };

  return (
    <div className="container-page py-6">
      <form role="search" onSubmit={submit} className="mb-6 grid gap-3 rounded-lg border border-line bg-white p-3 md:flex md:items-center">
        <Input key={query.q} name="q" type="search" label={searchLabel} hideLabel placeholder={searchLabel} defaultValue={query.q} icon={<Search />} className="min-w-0 flex-1" />
        {barFacets.map((facet) => (
          <Select
            key={facet}
            name={`bar-${facet}`}
            label={facetOptions[facet].title}
            hideLabel
            icon={barIcon[facet]}
            value={query[facet].length === 1 ? query[facet][0] : ""}
            onChange={(e) => update({ [facet]: e.target.value ? [e.target.value] : [] })}
            className="md:w-56"
          >
            <option value="">All {facet === "category" ? "Categories" : facet === "location" ? "Locations" : "Types"}</option>
            {facetOptions[facet].values.map((value) => (
              <option key={value} value={value}>
                {facetOptions[facet].label?.(value) ?? value}
              </option>
            ))}
          </Select>
        ))}
        <button type="submit" className={buttonClass()}>
          Search
        </button>
      </form>

      <div className="grid items-start gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside aria-label="Filters" className="hidden rounded-lg border border-line bg-white p-5 lg:block">
          {filters}
        </aside>

        <section aria-label="Results">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              {heading && <h2 className="text-3xl">{heading}</h2>}
              <p role="status" className={heading ? "text-sm text-muted" : "text-2xl font-light"}>
                {count}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => setFiltersOpen(true)} className={buttonClass({ variant: "outline", size: "sm", className: "lg:hidden" })}>
                <SlidersHorizontal aria-hidden="true" className="size-4" /> Filters{activeCount > 0 && ` (${activeCount})`}
              </button>
              <div className="flex items-center gap-2 text-sm">
                <span aria-hidden="true">Sort by:</span>
                <Select name="sort" label="Sort by" hideLabel value={query.sort} onChange={(e) => update({ sort: e.target.value as Sort })} className="w-44">
                  {Object.entries(sortLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              {layout === "row" && (
                <div className="hidden rounded-md border border-line bg-white md:flex">
                  {[
                    { on: false, label: "List view", Icon: List },
                    { on: true, label: "Grid view", Icon: LayoutGrid },
                  ].map(({ on, label, Icon }) => (
                    <Tooltip key={label} text={label}>
                      <button type="button" aria-label={label} aria-pressed={grid === on} onClick={() => setGrid(on)} className={cn("inline-flex size-10 items-center justify-center rounded-md", grid === on && "bg-navy text-white")}>
                        <Icon aria-hidden="true" className="size-4" />
                      </button>
                    </Tooltip>
                  ))}
                </div>
              )}
            </div>
          </div>

          {results.length === 0 ? (
            <EmptyState
              icon={<SearchX aria-hidden="true" />}
              title="No matching opportunities"
              action={
                <button type="button" onClick={clear} className={buttonClass()}>
                  Clear all filters
                </button>
              }
            >
              Try a different keyword or remove some filters.
            </EmptyState>
          ) : (
            <ul className={cn("stagger grid gap-2.5", grid && "sm:grid-cols-2 xl:grid-cols-3")}>
              {page.items.map((o) => (
                <li key={o.slug}>
                  <OpportunityCard opportunity={o} layout={grid ? "tile" : layout} />
                </li>
              ))}
            </ul>
          )}

          {results.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">
                Showing {page.start + 1} – {page.start + page.items.length} of {results.length}
              </p>
              <Pagination page={page.page} total={page.pages} onChange={(next) => update({ page: next })} />
            </div>
          )}
        </section>
      </div>

      <Overlay open={filtersOpen} onOpenChange={setFiltersOpen} title="Filters" variant="drawer">
        {filters}
        <button type="button" onClick={() => setFiltersOpen(false)} className={buttonClass({ className: "mt-6 w-full" })}>
          Show {count}
        </button>
      </Overlay>
    </div>
  );
}

export function ListingSkeleton() {
  return (
    <div className="container-page py-6" role="status" aria-label="Loading opportunities">
      <Skeleton className="mb-6 h-17" />
      <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <Skeleton className="hidden h-96 lg:block" />
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function Explorer(props: Props) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <ExplorerView {...props} />
    </Suspense>
  );
}
