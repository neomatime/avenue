import { describe, expect, it } from "vitest";
import { countFacet, paginate, parseQuery, search, toSearchParams } from "@/features/opportunity-discovery/query";
import { categories } from "@/lib/mock-data/categories";
import { opportunities } from "@/lib/mock-data/opportunities";
import { openOpportunities } from "@/lib/mock-services/opportunities";

const q = (s: string) => parseQuery(new URLSearchParams(s));
const open = openOpportunities();

describe("opportunity discovery", () => {
  it("has at least 20 unique open roles across all eight categories", () => {
    expect(open.length).toBeGreaterThanOrEqual(20);
    expect(new Set(opportunities.map((o) => o.slug)).size).toBe(opportunities.length);
    expect(new Set(opportunities.map((o) => o.reference)).size).toBe(opportunities.length);
    for (const c of categories) expect(open.some((o) => o.categorySlug === c.slug)).toBe(true);
  });

  it("excludes closed roles from listings", () => {
    expect(open.some((o) => o.closed)).toBe(false);
  });

  it("searches title and keywords, requiring every word", () => {
    expect(search(open, q("q=financial analyst&sort=relevance"))[0]?.title).toContain("Financial Analyst");
    expect(search(open, q("q=zzzz"))).toEqual([]);
  });

  it("combines facets and supports Other locations", () => {
    const result = search(open, q("category=finance&location=Pretoria&type=Full-time"));
    expect(result.every((o) => o.categorySlug === "finance" && o.location === "Pretoria")).toBe(true);
    const other = search(open, q("location=Other"));
    expect(other.length).toBe(countFacet(open, "location", "Other"));
    expect(other.every((o) => ["Rustenburg", "Gqeberha"].includes(o.location))).toBe(true);
  });

  it("sorts by closing date and newest", () => {
    const closing = search(open, q("sort=closing")).map((o) => o.closingDate);
    expect(closing).toEqual([...closing].sort());
    const newest = search(open, q("")).map((o) => o.postedAt);
    expect(newest).toEqual([...newest].sort().reverse());
  });

  it("round-trips the URL and clamps pages", () => {
    const text = "q=data&category=finance&category=operations&sort=closing&page=2";
    expect(toSearchParams(q(text)).toString()).toBe(text);
    expect(paginate([1, 2, 3], 9, 2)).toEqual({ page: 2, pages: 2, start: 2, items: [3] });
  });
});
