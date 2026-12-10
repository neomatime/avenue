"use client";

import { Input } from "@avenue/ui";
import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { articles } from "@/lib/mock-data/help";

export function HelpSearch() {
  const [term, setTerm] = useState("");
  const query = term.trim().toLowerCase();
  const matches = query ? articles.filter((a) => `${a.title} ${a.body.join(" ")}`.toLowerCase().includes(query)) : [];

  return (
    <div role="search" className="mt-5 max-w-lg">
      <Input type="search" name="help-search" label="Search help articles" hideLabel placeholder="Search for help articles, topics or questions" icon={<Search />} value={term} onChange={(e) => setTerm(e.target.value)} />
      {query && (
        <div className="mt-2 rounded-lg border border-line bg-white p-2 shadow-raised">
          <p role="status" className="px-3 py-1 text-xs text-muted">
            {matches.length ? `${matches.length} article${matches.length === 1 ? "" : "s"}` : "No articles found. Try another word or contact support."}
          </p>
          <ul>
            {matches.map((a) => (
              <li key={a.slug}>
                <Link href={`/help/${a.slug}`} className="flex min-h-10 items-center justify-between gap-3 rounded-sm px-3 text-sm hover:bg-ice-soft">
                  {a.title} <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
