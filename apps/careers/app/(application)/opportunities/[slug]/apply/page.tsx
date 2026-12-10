import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ApplicationWizard } from "@/features/applications/wizard";
import { opportunities } from "@/lib/mock-data/opportunities";
import { getOpportunity } from "@/lib/mock-services/opportunities";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => opportunities.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Apply for ${getOpportunity((await params).slug)?.title}` };
}

export default async function Page({ params }: Props) {
  const opportunity = getOpportunity((await params).slug);
  if (!opportunity) notFound();
  return (
    <Suspense>
      <ApplicationWizard key={opportunity.slug} opportunity={opportunity} />
    </Suspense>
  );
}
