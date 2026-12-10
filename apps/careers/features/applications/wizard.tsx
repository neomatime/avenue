"use client";

import { Alert, EmptyState, buttonClass } from "@avenue/ui";
import { MotionConfig, motion } from "framer-motion";
import { ArrowLeft, Briefcase, Calendar, ChartNoAxesColumnIncreasing, Layers, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Stepper, applicationSteps } from "@/components/applications/stepper";
import { Header } from "@/components/navigation/header";
import { useDemo } from "@/features/demo-state";
import { formatDate } from "@/lib/format";
import { getCategory } from "@/lib/mock-data/categories";
import type { Opportunity } from "@/lib/mock-data/types";
import { demoSubmitApplication } from "@/lib/mock-services/candidate";
import { experienceSchema, personalSchema } from "@/lib/validation/application";
import { ExperienceStep } from "./experience-step";
import { PersonalStep } from "./personal-step";
import { ReviewStep } from "./review-step";
import { Success } from "./success";

export function ApplicationWizard({ opportunity }: { opportunity: Opportunity }) {
  const router = useRouter();
  const params = useSearchParams();
  const demo = useDemo();
  const category = getCategory(opportunity.categorySlug)!;
  const draft = demo.drafts[opportunity.slug];
  const [reference, setReference] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // The URL carries the step so Back/Forward work; unfinished steps can't be skipped.
  const personalDone = personalSchema.safeParse(draft?.personal).success;
  const experienceDone = experienceSchema.safeParse(draft?.experience).success;
  const allowed = personalDone ? (experienceDone ? 2 : 1) : 0;
  const step = Math.min(Math.max(Number(params.get("step") ?? 1) - 1 || 0, 0), allowed);

  const goTo = (next: number) => window.history.pushState(null, "", `?step=${next + 1}`);

  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(step);
  useEffect(() => {
    if (previous.current === step) return;
    previous.current = step;
    window.scrollTo({ top: 0 });
    heading.current?.focus();
  }, [step]);

  useEffect(() => {
    if (reference) window.scrollTo({ top: 0 });
  }, [reference]);

  const exit = () => router.push(`/opportunities/${opportunity.slug}`);

  const submit = async () => {
    if (busy || !draft?.experience) return;
    setBusy(true);
    const next = await demoSubmitApplication(opportunity.categorySlug, demo.applications.length - 3);
    const { cv, documents } = draft.experience;
    demo.addApplication({ reference: next, opportunitySlug: opportunity.slug, submittedAt: "2026-12-10", step: 0, documents: [...(cv ? [cv] : []), ...documents] });
    demo.discardDraft(opportunity.slug);
    setReference(next);
    setBusy(false);
  };

  if (reference) {
    return (
      <>
        <Header focused />
        <main id="main" className="flex-1">
          <Success opportunity={opportunity} reference={reference} />
        </main>
      </>
    );
  }

  const existing = demo.applications.find((a) => a.opportunitySlug === opportunity.slug && !a.withdrawn);
  const blocked = opportunity.closed
    ? { title: "This opportunity is closed", text: "It no longer accepts applications.", href: "/opportunities", action: "Explore opportunities" }
    : existing
      ? { title: "You’ve already applied", text: `Your application ${existing.reference} for ${opportunity.title} has been received.`, href: `/account/applications/${existing.reference}`, action: "Track My Application" }
      : null;

  const summary = [
    [MapPin, opportunity.location],
    [Calendar, opportunity.type],
    [Layers, opportunity.arrangement],
    [ChartNoAxesColumnIncreasing, category.name],
  ] as const;

  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        <section className="relative isolate bg-ice-soft">
          <div className="absolute inset-y-0 right-0 hidden w-1/2 [mask-image:linear-gradient(to_right,transparent,black_35%)] lg:block">
            <Image src="/images/hero-job.webp" alt="" fill priority sizes="50vw" className="object-cover" />
          </div>
          <div className="container-page relative py-6">
            <Link href={`/opportunities/${opportunity.slug}`} className="inline-flex min-h-8 items-center gap-2 text-sm">
              <ArrowLeft aria-hidden="true" className="size-4" /> Back to Opportunity
            </Link>
            <h1 ref={heading} tabIndex={-1} className="mt-1 text-3xl font-extralight sm:text-5xl">
              Apply for {opportunity.title}
            </h1>
            {!blocked && (
              <p className="mt-1">
                Step {step + 1} of 3: {applicationSteps[step]}
              </p>
            )}
          </div>
        </section>

        <div className="container-page py-6">
          {blocked ? (
            <EmptyState
              icon={<Briefcase aria-hidden="true" />}
              title={blocked.title}
              action={
                <Link href={blocked.href} className={buttonClass()}>
                  {blocked.action}
                </Link>
              }
            >
              {blocked.text}
            </EmptyState>
          ) : (
            <>
              <Stepper current={step} />
              <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
                <MotionConfig reducedMotion="user">
                  <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22 }}>
                    {step === 0 && (
                      <>
                        <Alert className="mb-4">
                          <strong>Fields marked with an asterisk (*) are required.</strong> Your progress is kept while this tab stays open. It is not stored on a server in this demonstration.
                        </Alert>
                        <PersonalStep
                          defaults={draft?.personal ?? (demo.signedIn ? demo.profile : undefined)}
                          onBack={() => router.push(`/opportunities/${opportunity.slug}`)}
                          onSave={(personal) => {
                            demo.saveDraft(opportunity.slug, { personal });
                            exit();
                          }}
                          onNext={(personal) => {
                            demo.saveDraft(opportunity.slug, { personal });
                            goTo(1);
                          }}
                        />
                      </>
                    )}
                    {step === 1 && (
                      <ExperienceStep
                        role={opportunity.title}
                        category={category}
                        defaults={draft?.experience}
                        onBack={(experience) => {
                          demo.saveDraft(opportunity.slug, { experience });
                          goTo(0);
                        }}
                        onSave={(experience) => {
                          demo.saveDraft(opportunity.slug, { experience });
                          exit();
                        }}
                        onNext={(experience) => {
                          demo.saveDraft(opportunity.slug, { experience });
                          goTo(2);
                        }}
                      />
                    )}
                    {step === 2 && draft?.personal && draft.experience && (
                      <ReviewStep
                        personal={draft.personal}
                        experience={draft.experience}
                        category={category}
                        verified={demo.verifiedEmail === draft.personal.email}
                        busy={busy}
                        onEdit={goTo}
                        onSave={exit}
                        onVerified={() => demo.setVerifiedEmail(draft.personal!.email)}
                        onSubmit={() => void submit()}
                      />
                    )}
                  </motion.div>
                </MotionConfig>

                <aside aria-label="Opportunity summary" className="rounded-lg border border-line bg-white p-5 lg:sticky lg:top-20">
                  <p className="eyebrow">Opportunity summary</p>
                  <p className="mt-2 text-2xl font-light">{opportunity.title}</p>
                  <ul className="mt-2 divide-y divide-line text-sm">
                    {summary.map(([Icon, value]) => (
                      <li key={value} className="flex items-center gap-3 py-2.5">
                        <Icon aria-hidden="true" className="size-4" /> {value}
                      </li>
                    ))}
                    <li className="flex justify-between gap-3 py-2.5">
                      <span className="font-semibold">Closing Date</span> {formatDate(opportunity.closingDate)}
                    </li>
                    <li className="flex justify-between gap-3 py-2.5">
                      <span className="font-semibold">Reference</span> {opportunity.reference}
                    </li>
                  </ul>
                </aside>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}
