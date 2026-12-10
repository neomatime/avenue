import { buttonClass } from "@avenue/ui";
import { ArrowRight, BookOpen, Calendar, ChartNoAxesColumnIncreasing, CircleCheck, FileUser, Search, Target, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { HeroSearch } from "@/features/tenant-portal/hero-search";
import { tenant } from "@/lib/configuration/tenant";
import { categories } from "@/lib/mock-data/categories";
import { getOpportunity, openOpportunities } from "@/lib/mock-services/opportunities";

const featured = ["business-analyst", "data-analyst", "operations-coordinator", "software-engineer"].map((slug) => getOpportunity(slug)!);
const valueIcons = { growth: ChartNoAxesColumnIncreasing, purpose: Target, learning: BookOpen, work: Users };
const journey = [
  { title: "Discover", text: "Explore opportunities that match your skills and aspirations.", icon: Search },
  { title: "Apply", text: "Share your profile and tell us why you’re a great fit.", icon: FileUser },
  { title: "Interview", text: "Have meaningful conversations with our team.", icon: Calendar },
  { title: "Offer", text: "Receive an offer and take the next step in your career with HIMARK.", icon: CircleCheck },
];

const band = "grid gap-8 py-10 lg:grid-cols-[19rem_minmax(0,1fr)]";

export default function LandingPage() {
  const open = openOpportunities();
  const { spotlight, lifeValues } = tenant.content;

  return (
    <>
      <section className="relative isolate bg-ice-soft">
        <div className="hero-image relative h-52 overflow-hidden sm:h-72 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[62%] lg:[mask-image:linear-gradient(to_right,transparent,black_28%)]">
          <Image src={tenant.hero.image} alt="" fill priority sizes="(min-width: 1024px) 62vw, 100vw" className="object-cover" />
        </div>
        <div className="hero-copy container-page relative py-10 lg:py-16">
          <h1 className="max-w-xl text-5xl font-extralight sm:text-6xl">{tenant.hero.title}</h1>
          <p className="mt-4 max-w-md text-base">{tenant.hero.text}</p>
          <HeroSearch />
        </div>
      </section>

      <section className="container-page grid gap-6 py-10 xl:grid-cols-[19rem_minmax(0,1fr)]">
        <div data-reveal="left">
          <p className="eyebrow">Featured opportunities</p>
          <h2 className="mt-1 text-3xl">Explore role opportunities at {tenant.name}.</h2>
          <p className="mt-2 text-sm text-muted">A curated selection of opportunities across our business and functions.</p>
          <Link href="/opportunities/featured" className="mt-3 inline-flex min-h-6 items-center gap-2 text-sm font-semibold text-blue">
            View all featured roles <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((o) => (
            <li key={o.slug} data-reveal="scale">
              <OpportunityCard opportunity={o} layout="tile" />
            </li>
          ))}
        </ul>
      </section>

      <section className="grid bg-white lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div data-reveal="left" className="relative min-h-48 overflow-hidden">
          <Image src="/images/building-sign-band.webp" alt="The HIMARK building" fill sizes="(min-width: 1024px) 42vw, 100vw" className="drift object-cover" />
        </div>
        <div data-reveal="right" className="px-5 py-8 sm:px-8">
          <p className="eyebrow">Life at {tenant.name}</p>
          <h2 className="mt-1 text-3xl">
            More than a job.
            <br />A place to grow, contribute, and belong.
          </h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 2xl:grid-cols-4">
            {lifeValues.map((value) => {
              const Icon = valueIcons[value.icon];
              return (
                <li key={value.title} data-reveal="up" className="chip-row flex gap-3">
                  <span className="chip flex size-10 shrink-0 items-center justify-center rounded-lg bg-ice-soft text-blue">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-normal">{value.title}</h3>
                    <p className="text-sm text-muted">{value.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className={`container-page ${band}`}>
        <div data-reveal="left">
          <p className="eyebrow">Your career journey</p>
          <h2 className="mt-1 text-3xl">A simple, transparent application process.</h2>
        </div>
        <ol className="grid gap-6 sm:grid-cols-4 sm:gap-4">
          {journey.map(({ title, text, icon: Icon }, i) => (
            <li key={title} data-reveal="up" className="chip-row relative flex gap-4 sm:block">
              {i < journey.length - 1 && <span aria-hidden="true" className="absolute left-10 right-0 top-5 hidden h-px bg-blue/30 sm:block" />}
              <span className={`chip relative flex size-10 shrink-0 items-center justify-center rounded-full border ${i === 0 ? "border-blue bg-blue text-white" : "border-line bg-white text-blue"}`}>
                <Icon aria-hidden="true" className="size-4.5" />
              </span>
              <div>
                <h3 className="text-lg font-normal sm:mt-3">{title}</h3>
                <p className="text-sm text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={`container-page border-t border-line ${band}`}>
        <div data-reveal="left">
          <p className="eyebrow">Career categories</p>
          <h2 className="mt-1 text-3xl">Find your area.</h2>
        </div>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {categories.map((c) => (
            <li key={c.slug} data-reveal="up" className="border-b border-line">
              <Link href={`/categories/${c.slug}`} className="nudge flex min-h-14 items-center justify-between gap-3 transition-colors duration-300 hover:text-blue">
                <span className="text-lg font-light">{c.name}</span>
                <span className="flex items-center gap-3 text-sm text-muted">
                  {open.filter((o) => o.categorySlug === c.slug).length} roles <ArrowRight aria-hidden="true" className="size-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white">
        <div className="container-page grid items-center gap-8 py-10 lg:grid-cols-[19rem_22rem_minmax(0,1fr)]">
          <div data-reveal="left">
            <p className="eyebrow">Employee spotlight</p>
            <h2 className="mt-1 text-3xl">Real stories from our people.</h2>
            <p className="mt-2 text-sm text-muted">Hear from the people who make {tenant.name} a great place to build their careers.</p>
            <Link href="/life-at-company" className={buttonClass({ variant: "outline", size: "sm", className: "mt-4" })}>
              Life at {tenant.name}
            </Link>
          </div>
          <div data-reveal="scale" className="overflow-hidden rounded-lg">
            <Image src="/images/portrait-spotlight.webp" alt="" width={363} height={115} sizes="(min-width: 1024px) 352px, 100vw" className="drift h-44 w-full object-cover object-center" />
          </div>
          <figure data-reveal="right">
            <blockquote className="text-xl font-light italic">“{spotlight.quote}”</blockquote>
            <figcaption className="mt-3 text-sm">
              <span className="font-semibold">— {spotlight.name}</span>
              <span className="block text-muted">
                {spotlight.role} · {spotlight.tenure}
              </span>
            </figcaption>
          </figure>
        </div>
      </section>
    </>
  );
}
