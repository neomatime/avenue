import { buttonClass } from "@avenue/ui";
import { ArrowRight, Bell } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { Explorer } from "@/features/opportunity-discovery/explorer";
import { featuredOpportunities } from "@/lib/mock-services/opportunities";

export const metadata: Metadata = { title: "Featured Opportunities" };

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Opportunities" title="Featured Opportunities" text="Curated roles that are shaping our business, our clients and the industries we serve." image="/images/hero-featured.webp" />
      <Explorer items={featuredOpportunities()} layout="featured" heading="Featured Roles" noun="opportunities" searchLabel="Search opportunities by title, keyword or skill" barFacets={["category", "location", "type"]} defaultSort="relevance" />
      <section className="grid bg-white md:grid-cols-2">
        <div data-reveal="left" className="relative min-h-48 overflow-hidden">
          <Image src="/images/building-life-band.webp" alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="drift object-cover" />
        </div>
        <div data-reveal="right" className="px-6 py-8 sm:px-12">
          <p className="eyebrow">Life at HIMARK</p>
          <h2 className="mt-2 text-3xl">Build what’s next at HIMARK.</h2>
          <p className="mt-2 max-w-md text-sm text-muted">Be part of a team that solves real industry challenges, creates lasting impact and grows people, businesses and communities.</p>
          <Link href="/life-at-company" className="mt-4 inline-flex min-h-8 items-center gap-2 text-sm font-semibold">
            Explore Life at HIMARK <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
      <section className="bg-navy text-white">
        <div data-reveal="up" className="container-page flex flex-wrap items-center justify-between gap-4 py-8">
          <div>
            <h2 className="text-3xl">Don’t miss the right opportunity.</h2>
            <p className="text-sm text-white/80">Get updates on new roles that match your interests.</p>
          </div>
          <Link href="/account/notifications" className={buttonClass({ variant: "inverse" })}>
            <Bell aria-hidden="true" className="size-4" /> Create Job Alert
          </Link>
        </div>
      </section>
    </>
  );
}
