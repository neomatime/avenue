import { Badge, buttonClass, cn } from "@avenue/ui";
import { ArrowRight, Briefcase, Calendar, ChartNoAxesColumnIncreasing, Clock, Layers, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { tenant } from "@/lib/configuration/tenant";
import { formatDate, postedLabel } from "@/lib/format";
import { categoryName } from "@/lib/mock-data/categories";
import type { Opportunity } from "@/lib/mock-data/types";
import { SaveButton } from "./save-button";

export type CardLayout = "row" | "featured" | "recent" | "saved" | "tile";

const Meta = ({ icon: Icon, children }: { icon: typeof MapPin; children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
    <Icon aria-hidden="true" className="size-4 shrink-0" />
    {children}
  </span>
);

/** One component for every listing context, so rows never drift apart. */
export function OpportunityCard({ opportunity: o, layout = "row", savedOn }: { opportunity: Opportunity; layout?: CardLayout; savedOn?: string }) {
  const href = `/opportunities/${o.slug}`;
  const category = categoryName(o.categorySlug);
  const title = (
    <h3 className="text-lg transition-colors duration-300 group-hover:text-blue">
      <Link href={href} className="hover:text-blue">
        {o.title}
      </Link>
    </h3>
  );
  const shell = "group lift rounded-lg border border-line bg-white";
  const arrow = (
    <Link href={href} aria-label={`View ${o.title}`} className={buttonClass({ variant: "outline", size: "icon", className: "border-line" })}>
      <ArrowRight aria-hidden="true" className="size-4" />
    </Link>
  );

  if (layout === "tile") {
    return (
      <article className={cn(shell, "flex h-full flex-col p-5")}>
        <div className="flex items-start justify-between gap-3">
          {title}
          <ArrowRight aria-hidden="true" className="mt-1 size-4 shrink-0 group-hover:text-blue" />
        </div>
        <p className="mt-1 flex-1 text-sm text-muted">{o.summary}</p>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <Meta icon={MapPin}>{o.location}</Meta>
          <Meta icon={Calendar}>{o.type}</Meta>
        </div>
      </article>
    );
  }

  if (layout === "row") {
    return (
      <article className={cn(shell, "grid items-center gap-x-4 gap-y-2 px-5 py-3 md:grid-cols-[minmax(0,2fr)_1fr_0.8fr_1.1fr_auto]")}>
        <div>
          <div className="flex flex-wrap items-center gap-3">
            {title}
            {o.featured && <Badge className="py-0.5 uppercase">Featured</Badge>}
          </div>
          <p className="text-sm text-muted">{category}</p>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm md:contents">
          <Meta icon={MapPin}>{o.location}</Meta>
          <Meta icon={Briefcase}>{o.type}</Meta>
          <Meta icon={Clock}>{postedLabel(o.postedAt)}</Meta>
        </div>
        <div className="hidden md:block">{arrow}</div>
      </article>
    );
  }

  const meta = (
    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/90">
      {layout !== "featured" && <Meta icon={Layers}>{category}</Meta>}
      <Meta icon={MapPin}>{o.location}</Meta>
      {layout === "saved" ? (
        <Meta icon={Calendar}>Saved on {formatDate(savedOn ?? o.postedAt)}</Meta>
      ) : (
        <>
          <Meta icon={Briefcase}>{o.type}</Meta>
          <Meta icon={ChartNoAxesColumnIncreasing}>{o.level}</Meta>
        </>
      )}
    </div>
  );

  return (
    <article className={cn(shell, "flex flex-wrap items-center gap-4 p-4 sm:px-6")}>
      {layout === "featured" && (
        <span aria-hidden="true" className="hidden size-14 items-center justify-center rounded-lg bg-ice-soft chip sm:flex">
          <Image src={tenant.monogram} alt="" width={28} height={26} className="h-6 w-auto" />
        </span>
      )}
      {layout === "recent" && <Badge className="self-start">New</Badge>}
      <div className="min-w-0 flex-1 basis-60">
        {title}
        {layout === "featured" && <p className="text-sm text-muted">{category}</p>}
        {meta}
      </div>
      {layout === "featured" && (
        <div className="flex items-center gap-4">
          <Badge className="uppercase">Featured</Badge>
          {arrow}
        </div>
      )}
      {layout === "recent" && (
        <>
          <p className="text-sm">
            <Meta icon={Calendar}>{postedLabel(o.postedAt)}</Meta>
          </p>
          <Link href={`${href}/apply`} className={buttonClass({ size: "sm" })} aria-label={`Apply now for ${o.title}`}>
            Apply Now <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </>
      )}
      {layout === "saved" && (
        <div className="flex items-center gap-3">
          <Link href={href} className={buttonClass({ variant: "outline", size: "sm" })} aria-label={`View role: ${o.title}`}>
            View Role <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <SaveButton slug={o.slug} title={o.title} />
        </div>
      )}
    </article>
  );
}
