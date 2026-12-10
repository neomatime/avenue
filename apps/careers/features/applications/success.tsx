import { Badge, buttonClass } from "@avenue/ui";
import { ArrowRight, Briefcase, Calendar, Check, CircleCheck, Layers, Lightbulb, MapPin, Search, Star, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { StatusTimeline } from "@/components/applications/status-timeline";
import { categoryName } from "@/lib/mock-data/categories";
import type { Opportunity } from "@/lib/mock-data/types";
import { relatedOpportunities } from "@/lib/mock-services/opportunities";

const tips = [
  { title: "Stay informed", text: "Track your application for status updates.", icon: Lightbulb },
  { title: "Be prepared", text: "Review the role and our business ahead of a potential interview.", icon: User },
  { title: "Show your impact", text: "Be ready to share experiences and results that demonstrate your skills.", icon: Star },
];

export function Success({ opportunity, reference }: { opportunity: Opportunity; reference: string }) {
  const category = categoryName(opportunity.categorySlug);
  const more = relatedOpportunities(opportunity, 2);
  const facts = [
    [Briefcase, "Position", opportunity.title],
    [Layers, "Application reference", reference],
    [CircleCheck, "Status", <Badge key="status">Application received</Badge>],
    [Calendar, "Submitted", "Today"],
    [MapPin, "Location", opportunity.location],
  ] as const;

  return (
    <>
      <section className="relative isolate bg-ice-soft">
        <div className="absolute inset-y-0 right-0 hidden w-1/3 [mask-image:linear-gradient(to_right,transparent,black_40%)] lg:block">
          <Image src="/images/hero-success.webp" alt="" fill priority sizes="33vw" className="object-cover" />
        </div>
        <div className="container-page relative flex flex-col gap-5 py-10 sm:flex-row sm:items-center">
          <span className="step-enter flex size-18 shrink-0 items-center justify-center rounded-full bg-ice text-blue">
            <Check aria-hidden="true" className="size-9" />
          </span>
          <div className="hero-copy max-w-2xl">
            <h1 tabIndex={-1} className="text-4xl font-extralight sm:text-5xl">
              Your next chapter is one step closer.
            </h1>
            <p role="status" className="mt-3">
              Your application for the <strong>{opportunity.title}</strong> position has been submitted successfully. Thank you for your interest in a career at HIMARK.
            </p>
            <p className="mt-2 text-sm text-muted">Demonstration only: nothing was sent to HIMARK and no email was issued.</p>
          </div>
        </div>
      </section>

      <div className="container-page grid items-start gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div>
          <dl className="grid gap-4 rounded-lg border border-line bg-white p-5 sm:grid-cols-2 xl:grid-cols-5">
            {facts.map(([Icon, term, value]) => (
              <div key={term}>
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
                  <Icon aria-hidden="true" className="size-4" /> {term}
                </dt>
                <dd className="mt-1 pl-6 text-sm font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-8 text-3xl">What happens next?</h2>
          <p className="mb-6 text-sm text-muted">Here’s what you can expect after submitting your application.</p>
          <StatusTimeline current={0} />
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={`/account/applications/${reference}`} className={buttonClass({ size: "lg" })}>
              Track My Application <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link href="/opportunities" className={buttonClass({ variant: "outline", size: "lg" })}>
              <Search aria-hidden="true" className="size-4" /> Explore More Opportunities
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          <aside className="rounded-lg border border-line bg-white p-5">
            <h2 className="eyebrow">More opportunities in {category}</h2>
            <ul className="mt-3 space-y-2">
              {more.map((o) => (
                <li key={o.slug}>
                  <Link href={`/opportunities/${o.slug}`} className="lift flex items-center gap-3 rounded-md border border-line p-3">
                    <Briefcase aria-hidden="true" className="size-4 shrink-0" />
                    <span className="flex-1 text-sm">
                      <span className="block font-semibold">{o.title}</span>
                      <span className="text-muted">
                        {o.location} · {o.type}
                      </span>
                    </span>
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={`/categories/${opportunity.categorySlug}`} className="mt-3 inline-flex min-h-6 items-center gap-2 text-sm font-semibold text-blue">
              View all {category} opportunities <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </aside>
          <aside className="rounded-lg border border-line bg-white p-5">
            <h2 className="eyebrow">Candidate tips</h2>
            <ul className="mt-3 divide-y divide-line">
              {tips.map(({ title, text, icon: Icon }) => (
                <li key={title} className="flex gap-3 py-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ice-soft text-blue">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <div className="text-sm">
                    <h3 className="font-semibold">{title}</h3>
                    <p className="text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </>
  );
}
