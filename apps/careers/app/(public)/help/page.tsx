import { ArrowRight, Briefcase, ChartNoAxesColumnIncreasing, Clock, FileText, Mail, Plus, User } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { HelpSearch } from "@/features/tenant-portal/help-search";
import { tenant } from "@/lib/configuration/tenant";
import { articles, helpTopics } from "@/lib/mock-data/help";

export const metadata: Metadata = { title: "Help Centre" };

const topicIcons = { applying: FileText, account: User, status: Briefcase, working: ChartNoAxesColumnIncreasing };

export default function Page() {
  return (
    <>
      <PageHero variant="diagonal" crumbs={[{ label: "Help Centre" }]} eyebrow="Support" title="Help Centre" text="Find answers, get guidance and access the support you need throughout your career journey with HIMARK." image="/images/hero-help.webp">
        <HelpSearch />
      </PageHero>

      <section className="container-page py-8">
        <h2 className="mb-4 text-2xl">Browse Help Topics</h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {helpTopics.map((topic) => {
            const Icon = topicIcons[topic.id];
            return (
              <li key={topic.id} data-reveal="up">
                <a href={`#topic-${topic.id}`} className="lift flex h-full items-center gap-4 rounded-lg border border-line bg-white p-5">
                  <span className="chip flex size-11 shrink-0 items-center justify-center rounded-lg">
                    <Icon aria-hidden="true" className="size-7" strokeWidth={1.4} />
                  </span>
                  <span className="flex-1">
                    <span className="block font-medium">{topic.title}</span>
                    <span className="block text-sm text-muted">{topic.text}</span>
                  </span>
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="container-page grid gap-8 pb-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="mb-4 text-2xl">Frequently Asked Questions</h2>
          <div className="space-y-2">
            {articles
              .filter((a) => a.faq)
              .map((a) => (
                <details key={a.slug} data-reveal="up" className="group rounded-lg border border-line bg-white px-5 transition-colors duration-300 hover:border-line-strong">
                  <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
                    {a.title}
                    <Plus aria-hidden="true" className="size-4 shrink-0 transition-transform duration-500 ease-glide group-open:rotate-45" />
                  </summary>
                  <p className="pb-2 text-sm text-muted">{a.body[0]}</p>
                  <Link href={`/help/${a.slug}`} className="mb-3 inline-flex min-h-6 items-center text-sm font-semibold text-blue">
                    Read the full answer
                  </Link>
                </details>
              ))}
          </div>
        </div>
        <div data-reveal="right" className="relative overflow-hidden rounded-lg bg-navy p-7 text-white">
          <Image src="/images/panel-dark.webp" alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover opacity-60" />
          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-widest">Still need help?</p>
            <h2 className="mt-2 text-4xl">Contact Support</h2>
            <p className="mt-2 text-sm text-white/85">Couldn’t find what you’re looking for? Our team is here to assist you.</p>
            <dl className="mt-6 grid gap-5 text-sm sm:grid-cols-2">
              <div>
                  <dt className="flex items-center gap-2 font-semibold">
                    <Mail aria-hidden="true" className="size-5 shrink-0" /> Email Us
                  </dt>
                  <dd>
                    <a href={`mailto:${tenant.support.email}`} className="break-all underline-offset-4 hover:underline">
                      {tenant.support.email}
                    </a>
                  </dd>
                </div>
              <div>
                  <dt className="flex items-center gap-2 font-semibold">
                    <Clock aria-hidden="true" className="size-5 shrink-0" /> Support Hours
                  </dt>
                  <dd>{tenant.support.hours}</dd>
                </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="container-page grid gap-8 border-t border-line py-8 sm:grid-cols-2 lg:grid-cols-4">
        {helpTopics.map((topic) => (
          <div key={topic.id} id={`topic-${topic.id}`} data-reveal="up" className="scroll-mt-20">
            <h2 className="text-xl">{topic.title}</h2>
            <ul className="mt-2">
              {articles
                .filter((a) => a.topic === topic.id)
                .map((a) => (
                  <li key={a.slug}>
                    <Link href={`/help/${a.slug}`} className="sweep inline-flex min-h-8 items-center text-sm hover:text-blue">
                      {a.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
