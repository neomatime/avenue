"use client";

import { Input, Select, buttonClass } from "@avenue/ui";
import { Layers, MapPin, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { categories } from "@/lib/mock-data/categories";
import { locations } from "@/lib/mock-data/opportunities";

export function HeroSearch() {
  const router = useRouter();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    new FormData(event.currentTarget).forEach((value, key) => {
      if (String(value).trim()) params.set(key, String(value).trim());
    });
    router.push(`/opportunities?${params}`);
  };

  return (
    <form role="search" onSubmit={submit} className="mt-8 grid max-w-3xl gap-3 rounded-lg bg-white p-3 shadow-raised md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-end">
      <Input name="q" type="search" label="Search by keyword" placeholder="e.g. Analyst, Data" icon={<Search />} />
      <Select name="location" label="Location" icon={<MapPin />}>
        <option value="">All Locations</option>
        {locations.map((l) => (
          <option key={l}>{l}</option>
        ))}
      </Select>
      <Select name="category" label="Category" icon={<Layers />}>
        <option value="">All Categories</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </Select>
      <button type="submit" className={buttonClass()}>
        <Search aria-hidden="true" className="size-4" /> Search
      </button>
    </form>
  );
}
