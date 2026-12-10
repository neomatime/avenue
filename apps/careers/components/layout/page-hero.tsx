import { cn } from "@avenue/ui";
import { ChevronRight, House } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link href="/" className="inline-flex size-6 items-center justify-center">
            <House aria-hidden="true" className="size-4" />
            <span className="sr-only">Home</span>
          </Link>
        </li>
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-2">
            <ChevronRight aria-hidden="true" className="size-3.5 text-muted" />
            {item.href ? (
              <Link href={item.href} className="inline-flex min-h-6 items-center hover:text-blue">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-semibold">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

type Props = {
  title: ReactNode;
  eyebrow?: string;
  text?: string;
  image: string;
  crumbs?: { label: string; href?: string }[];
  /** "diagonal" is the editorial/category cut; "fade" is the listing banner. */
  variant?: "diagonal" | "fade";
  children?: ReactNode;
  className?: string;
};

/** Page banner. Text is real HTML; the photograph sits beside it (above it on small screens). */
export function PageHero({ title, eyebrow, text, image, crumbs, variant = "fade", children, className }: Props) {
  const diagonal = variant === "diagonal";
  return (
    <section className={cn("relative isolate overflow-hidden", diagonal ? "bg-canvas" : "bg-ice-soft", className)}>
      <div
        className={cn(
          "hero-image relative h-44 overflow-hidden sm:h-60 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[60%]",
          diagonal ? "lg:[clip-path:polygon(18%_0,100%_0,100%_100%,0_100%)]" : "lg:[mask-image:linear-gradient(to_right,transparent,black_30%)]",
        )}
      >
        <Image src={image} alt="" fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
      </div>
      <div className="container-page relative py-8 lg:flex lg:min-h-80 lg:flex-col lg:justify-center">
        <div className="hero-copy lg:max-w-[40%]">
          {crumbs && <Breadcrumbs items={crumbs} />}
          {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
          <h1 className="text-4xl font-extralight sm:text-5xl">{title}</h1>
          {text && <p className="mt-3 max-w-lg text-base text-ink/90">{text}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
