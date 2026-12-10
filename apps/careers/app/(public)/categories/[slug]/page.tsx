import { ChartNoAxesColumnIncreasing, Layers, Target } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/page-hero";
import { Explorer } from "@/features/opportunity-discovery/explorer";
import { categories, getCategory } from "@/lib/mock-data/categories";
import { openOpportunities } from "@/lib/mock-services/opportunities";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => categories.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = getCategory((await params).slug);
  return { title: `${category?.name} careers`, description: category?.intro };
}

const icons = [ChartNoAxesColumnIncreasing, Layers, Target];

export default async function Page({ params }: Props) {
  const category = getCategory((await params).slug);
  if (!category) notFound();
  const items = openOpportunities().filter((o) => o.categorySlug === category.slug);

  return (
    <>
      <PageHero
        variant="diagonal"
        crumbs={[{ label: "Explore Opportunities", href: "/opportunities" }, { label: category.name }]}
        eyebrow="Career category"
        title={category.name}
        text={category.intro}
        image={`/images/category-${category.slug}.webp`}
      >
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
          {category.pillars.map((pillar, i) => {
            const Icon = icons[i]!;
            return (
              <li key={pillar} className="flex items-center gap-2 text-sm">
                <Icon aria-hidden="true" className="size-5" /> {pillar}
              </li>
            );
          })}
        </ul>
      </PageHero>
      <Explorer key={category.slug} items={items} noun={`${category.name} Opportunities`} searchLabel={`Search ${category.name} opportunities`} hideFacet="category" barFacets={["location", "arrangement"]} />
    </>
  );
}
