import { categoryName } from "@/lib/mock-data/categories";
import type { Opportunity } from "@/lib/mock-data/types";

export const facets = ["category", "location", "type", "level", "arrangement"] as const;
export type Facet = (typeof facets)[number];
export type Sort = "relevance" | "newest" | "closing";

export type Query = { q: string; sort: Sort; page: number } & Record<Facet, string[]>;

export const facetValue: Record<Facet, (o: Opportunity) => string> = {
  category: (o) => o.categorySlug,
  location: (o) => o.location,
  type: (o) => o.type,
  level: (o) => o.level,
  arrangement: (o) => o.arrangement,
};

/** "Other" matches any location outside the main cities. */
export const MAIN_LOCATIONS = ["Johannesburg", "Pretoria", "Cape Town", "Durban"];

const matchesFacet = (o: Opportunity, facet: Facet, selected: string[]) => {
  if (!selected.length) return true;
  const value = facetValue[facet](o);
  return selected.includes(value) || (facet === "location" && selected.includes("Other") && !MAIN_LOCATIONS.includes(value));
};

export function parseQuery(params: URLSearchParams, defaultSort: Sort = "newest"): Query {
  const sort = params.get("sort");
  return {
    q: params.get("q") ?? "",
    sort: sort === "relevance" || sort === "closing" || sort === "newest" ? sort : defaultSort,
    page: Math.max(1, Math.floor(Number(params.get("page"))) || 1),
    category: params.getAll("category"),
    location: params.getAll("location"),
    type: params.getAll("type"),
    level: params.getAll("level"),
    arrangement: params.getAll("arrangement"),
  };
}

export function toSearchParams(query: Query, defaultSort: Sort = "newest") {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  for (const facet of facets) query[facet].forEach((v) => params.append(facet, v));
  if (query.sort !== defaultSort) params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));
  return params;
}

function score(o: Opportunity, words: string[]) {
  const title = o.title.toLowerCase();
  const rest = `${categoryName(o.categorySlug)} ${o.location} ${o.summary} ${o.qualifications.join(" ")}`.toLowerCase();
  let total = 0;
  for (const word of words) {
    if (title.includes(word)) total += 10;
    else if (rest.includes(word)) total += 1;
    else return 0;
  }
  return total;
}

export function search(items: Opportunity[], query: Query): Opportunity[] {
  const words = query.q.toLowerCase().split(/\s+/).filter(Boolean);
  const matched = items
    .filter((o) => facets.every((facet) => matchesFacet(o, facet, query[facet])))
    .map((o) => ({ o, score: words.length ? score(o, words) : Number(o.featured) }))
    .filter((m) => !words.length || m.score > 0);

  matched.sort((a, b) => {
    if (query.sort === "closing") return a.o.closingDate.localeCompare(b.o.closingDate);
    if (query.sort === "relevance" && a.score !== b.score) return b.score - a.score;
    return b.o.postedAt.localeCompare(a.o.postedAt);
  });
  return matched.map((m) => m.o);
}

export const countFacet = (items: Opportunity[], facet: Facet, value: string) =>
  items.filter((o) => matchesFacet(o, facet, [value])).length;

export function paginate<T>(items: T[], page: number, size: number) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(page, pages);
  const start = (current - 1) * size;
  return { page: current, pages, start, items: items.slice(start, start + size) };
}
