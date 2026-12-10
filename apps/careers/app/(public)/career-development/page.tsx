import { buttonClass } from "@avenue/ui";
import { ArrowRight, BookOpen, ChartNoAxesColumnIncreasing, Layers, Sprout, Target, Users } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = { title: "Career Development" };

const pathway = [
  { title: "Build", text: "Strengthen your foundation and core capabilities.", icon: Sprout },
  { title: "Grow", text: "Broaden your experience and take on more responsibility.", icon: Layers },
  { title: "Lead", text: "Develop your leadership and create impact.", icon: Users },
  { title: "Advance", text: "Step into greater scope, influence and opportunity.", icon: Target },
];
const learning = [
  { title: "Technical & Digital", text: "Build in-demand skills across technology, data and digital transformation.", image: "/images/learning-technical.webp" },
  { title: "Leadership & Management", text: "Develop the mindset, capability and confidence to lead high-performing teams.", image: "/images/learning-leadership.webp" },
  { title: "Professional Excellence", text: "Continuous learning for greater impact, performance and industry relevance.", image: "/images/learning-professional.webp" },
];
const programmes = "/help/learning-and-development";

export default function Page() {
  return (
    <>
      <PageHero variant="diagonal" crumbs={[{ label: "Career Development" }]} eyebrow="Career development" title="Grow your skills. Expand your impact." text="At HIMARK, career development is intentional. We create the space, tools and opportunities for you to grow, lead and build a long-term career with impact." image="/images/hero-career-development.webp">
        <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-sm font-medium">
          {[
            ["Learn", BookOpen] as const,
            ["Develop", ChartNoAxesColumnIncreasing] as const,
            ["Advance", Layers] as const,
          ].map(([label, Icon]) => (
            <li key={label} className="flex items-center gap-2">
              <Icon aria-hidden="true" className="size-5" /> {label}
            </li>
          ))}
        </ul>
      </PageHero>

      <section className="border-y border-line bg-white">
        <div className="container-page grid gap-8 py-10 lg:grid-cols-[19rem_minmax(0,1fr)]">
          <div data-reveal="left">
            <p className="eyebrow">Your development pathway</p>
            <h2 className="mt-1 text-3xl">A clear path for your growth</h2>
          </div>
          <ol className="grid gap-6 sm:grid-cols-4 sm:gap-4">
            {pathway.map(({ title, text, icon: Icon }, i) => (
              <li key={title} data-reveal="up" className="chip-row relative flex gap-4 sm:block">
                {i < pathway.length - 1 && <span aria-hidden="true" className="absolute left-12 right-0 top-6 hidden h-px bg-line-strong/50 sm:block" />}
                <span className="chip relative flex size-12 shrink-0 items-center justify-center rounded-full border border-line bg-canvas">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="text-lg sm:mt-3">{title}</h3>
                  <p className="text-sm text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page grid gap-8 py-10 xl:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
        <div>
          <p className="eyebrow">Learning opportunities</p>
          <div className="mt-1 mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-3xl">Develop the skills for what’s next</h2>
            <Link href={programmes} className="inline-flex min-h-6 items-center gap-2 text-sm font-semibold text-blue">
              View All Learning Opportunities <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <ul className="grid gap-4 md:grid-cols-3">
            {learning.map((item) => (
              <li key={item.title} data-reveal="scale">
                <div className="lift zoom h-full overflow-hidden rounded-lg border border-line bg-white">
                <div className="overflow-hidden">
                  <Image src={item.image} alt="" width={323} height={83} className="h-24 w-full object-cover" />
                </div>
                <div className="p-4">
                  <h3>{item.title}</h3>
                  <p className="mt-1 text-sm text-muted">{item.text}</p>
                </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div data-reveal="right" className="relative overflow-hidden rounded-lg bg-ice-soft p-7">
          <Image src="/images/panel-growth.webp" alt="" width={185} height={218} className="absolute bottom-0 right-0 h-full w-auto opacity-40" />
          <div className="relative">
            <p className="eyebrow">Growth support</p>
            <h2 className="mt-1 text-3xl">More than a job</h2>
            <p className="mt-2 max-w-sm text-sm text-muted">From structured learning and mentorship to real project exposure, we invest in your long-term growth at HIMARK.</p>
            <Link href={programmes} className={buttonClass({ className: "mt-5" })}>
              Explore Our Programmes <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
