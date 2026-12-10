import { buttonClass } from "@avenue/ui";
import { ArrowRight, ArrowUpRight, ChartNoAxesColumnIncreasing, Layers, Target, Users } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { PeopleStory } from "@/features/tenant-portal/people-story";
import { StoryButton } from "@/features/tenant-portal/story-button";

export const metadata: Metadata = { title: "Life at HIMARK" };

const highlights = [
  { text: "A diverse, high-performing team", icon: Users },
  { text: "Work that creates real impact", icon: ChartNoAxesColumnIncreasing },
  { text: "A culture of growth and support", icon: Layers },
];
const values = [
  { title: "Impact", text: "We solve real problems and create lasting value.", icon: Target },
  { title: "People First", text: "We invest in our people and grow together.", icon: Users },
  { title: "Excellence", text: "We set a high standard and deliver with discipline.", icon: Layers },
  { title: "Growth", text: "We are always learning, evolving and building what’s next.", icon: ArrowUpRight },
];

export default function Page() {
  return (
    <>
      <PageHero variant="diagonal" crumbs={[{ label: "Life at HIMARK" }]} eyebrow="Our people" title="Life at HIMARK" text="More than a place to work. A space to do meaningful work, grow your skills, solve real industry challenges and build what’s next for Africa." image="/images/hero-life.webp">
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/opportunities" className={buttonClass()}>
            Explore Opportunities <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <StoryButton />
        </div>
      </PageHero>

      <section className="container-page grid gap-10 py-10 lg:grid-cols-[1.2fr_1fr_1.5fr]">
        <div data-reveal="left">
          <p className="eyebrow">Our culture</p>
          <h2 className="mt-1 text-3xl">People. Purpose. Progress.</h2>
          <p className="mt-3 text-sm text-muted">We are a people-first, high-performance company that thrives on collaboration, curiosity and impact. At HIMARK, you’ll work alongside exceptional people, tackle complex challenges and see your contribution create real value.</p>
        </div>
        <ul className="space-y-6 self-center border-line lg:border-l lg:pl-10">
          {highlights.map(({ text, icon: Icon }) => (
            <li key={text} data-reveal="up" className="chip-row flex items-center gap-4 text-sm font-medium">
              <span className="chip flex size-10 shrink-0 items-center justify-center rounded-lg">
                <Icon aria-hidden="true" className="size-6" />
              </span>
              {text}
            </li>
          ))}
        </ul>
        <div data-reveal="right">
          <div className="lift zoom grid h-full overflow-hidden rounded-lg border border-line bg-white sm:grid-cols-2">
          <div className="relative min-h-48 overflow-hidden">
            <Image src="/images/life-story.webp" alt="" fill sizes="(min-width: 640px) 25vw, 100vw" className="object-cover" />
          </div>
          <PeopleStory />
          </div>
        </div>
      </section>

      <section className="container-page grid gap-8 border-t border-line py-10 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div data-reveal="left">
          <p className="eyebrow">Our values</p>
          <h2 className="mt-1 text-3xl">What we stand for</h2>
          <p className="mt-2 text-sm text-muted">The principles that shape how we work, lead and grow together.</p>
        </div>
        {values.map(({ title, text, icon: Icon }) => (
          <div key={title} data-reveal="up" className="chip-row border-line lg:border-l lg:pl-6">
            <span className="chip inline-flex size-12 items-center justify-center rounded-lg">
              <Icon aria-hidden="true" className="size-7" strokeWidth={1.4} />
            </span>
            <h3 className="mt-3 text-xl font-normal">{title}</h3>
            <p className="mt-1 text-sm text-muted">{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
