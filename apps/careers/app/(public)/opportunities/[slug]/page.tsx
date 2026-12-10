import { Alert, buttonClass } from "@avenue/ui";
import { ArrowRight, Briefcase, Calendar, ChartNoAxesColumnIncreasing, Clock, Hash, Heart, Laptop, Layers, MapPin, Sprout, Users, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DraftNotice } from "@/components/applications/draft-notice";
import { PageHero } from "@/components/layout/page-hero";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { SaveButton } from "@/components/opportunities/save-button";
import { ShareButton } from "@/components/opportunities/share-button";
import { formatDate, postedLabel } from "@/lib/format";
import { categoryName } from "@/lib/mock-data/categories";
import { opportunities } from "@/lib/mock-data/opportunities";
import { getOpportunity, relatedOpportunities } from "@/lib/mock-services/opportunities";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => opportunities.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const o = getOpportunity((await params).slug);
  return { title: o?.title, description: o?.summary };
}

const benefits = [
  { title: "Growth & Development", text: "Ongoing learning, professional support, and clear career pathways.", icon: Sprout },
  { title: "Wellbeing & Balance", text: "Flexible hybrid work, wellbeing programmes, and time to recharge.", icon: Heart },
  { title: "Meaningful Impact", text: "Work on high-impact initiatives that drive long-term value.", icon: Users },
  { title: "A People-First Culture", text: "A supportive, inclusive environment where great people do their best work.", icon: Layers },
];
const process = [
  ["Apply", "Submit your application online (CV and profile)."],
  ["Screening", "We’ll review your application and be in touch."],
  ["Interviews", "A series of conversations with the hiring team."],
  ["Outcome", "We’ll share feedback and next steps with you."],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section data-reveal="up" className="grid gap-3 border-b border-line py-6 last:border-0 md:grid-cols-[14rem_minmax(0,1fr)]">
      <h2 className="text-2xl">{title}</h2>
      <div className="text-sm">{children}</div>
    </section>
  );
}

const Bullets = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-1 pl-4 marker:text-blue">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

export default async function Page({ params }: Props) {
  const o = getOpportunity((await params).slug);
  if (!o) notFound();
  const category = categoryName(o.categorySlug);
  const related = relatedOpportunities(o);

  const chips = [
    [MapPin, o.location],
    [Briefcase, o.type],
    [Layers, o.arrangement],
    [ChartNoAxesColumnIncreasing, category],
    [Clock, postedLabel(o.postedAt)],
  ] as const;
  const summary = [
    [Hash, "Reference", o.reference],
    [Layers, "Department", category],
    [Calendar, "Closing Date", formatDate(o.closingDate)],
    [ChartNoAxesColumnIncreasing, "Experience Level", o.level],
    [Laptop, "Work Arrangement", o.arrangement],
    ...(o.salary ? [[Wallet, "Salary", o.salary] as const] : []),
  ] as const;

  return (
    <>
      <PageHero crumbs={[{ label: "Explore Opportunities", href: "/opportunities" }, { label: category, href: `/categories/${o.categorySlug}` }, { label: o.title }]} title={o.title} image="/images/hero-job.webp">
        <ul className="mt-4 flex flex-wrap gap-2">
          {chips.map(([Icon, label]) => (
            <li key={label} className="flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm">
              <Icon aria-hidden="true" className="size-4" /> {label}
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-xl">{o.summary}</p>
      </PageHero>

      <div className="container-page grid items-start gap-8 py-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div>
          <Section title="About the Opportunity">
            <p>{o.about}</p>
          </Section>
          <Section title="Key Responsibilities">
            <Bullets items={o.responsibilities} />
          </Section>
          <Section title="Qualifications & Experience">
            <Bullets items={o.qualifications} />
          </Section>
          <Section title="What You’ll Bring">
            <Bullets items={o.bring} />
          </Section>
          <Section title="Benefits & Why Join HIMARK.">
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {benefits.map(({ title, text, icon: Icon }) => (
                <li key={title} className="chip-row">
                  <Icon aria-hidden="true" className="mb-2 size-5 text-blue" />
                  <h3 className="text-sm font-semibold">{title}</h3>
                  <p className="text-xs text-muted">{text}</p>
                </li>
              ))}
            </ul>
          </Section>
          <Section title="What to Expect in the Hiring Process">
            <ol className="grid gap-4 sm:grid-cols-4">
              {process.map(([title, text], i) => (
                <li key={title} className="flex gap-3">
                  <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ice text-xs font-bold text-blue">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold">{title}</h3>
                    <p className="text-xs text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        </div>

        <aside aria-labelledby="summary-heading" className="rounded-lg border border-line bg-white p-5 max-lg:order-first lg:sticky lg:top-20 lg:mt-4">
          <h2 id="summary-heading" className="eyebrow">
            Opportunity summary
          </h2>
          <dl className="mt-3 divide-y divide-line text-sm">
            {summary.map(([Icon, term, value]) => (
              <div key={term} className="flex items-center gap-3 py-2.5">
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                <dt className="font-semibold">{term}</dt>
                <dd className="ml-auto text-right">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 grid gap-2">
            <DraftNotice slug={o.slug} />
            {o.closed ? (
              <Alert>This opportunity is closed and no longer accepts applications.</Alert>
            ) : (
              <Link href={`/opportunities/${o.slug}/apply`} className={buttonClass()}>
                Apply Now <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            )}
            {!o.closed && <SaveButton slug={o.slug} title={o.title} variant="full" />}
            <ShareButton title={o.title} />
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="border-t border-line">
          <div className="container-page grid gap-6 py-8 xl:grid-cols-[19rem_minmax(0,1fr)]">
            <div data-reveal="left">
              <p className="eyebrow">Related opportunities</p>
              <h2 className="mt-1 text-3xl">Explore similar roles at HIMARK.</h2>
            </div>
            <ul className="grid gap-4 md:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug} data-reveal="scale">
                  <OpportunityCard opportunity={r} layout="tile" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
