import { Bell, Bookmark, Layers } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { tenant } from "@/lib/configuration/tenant";

type Props = { title: string; text: string; image: string; eyebrow: string; heading: string; intro: string; children: ReactNode };

const perks = [
  [Bookmark, "Save opportunities"],
  [Layers, "Track applications"],
  [Bell, "Get updates"],
] as const;

export function AuthSplit({ title, text, image, eyebrow, heading, intro, children }: Props) {
  return (
    <div className="grid flex-1 lg:grid-cols-[54%_46%]">
      <div className="hero-image relative isolate hidden overflow-hidden bg-navy-deep text-white lg:flex lg:flex-col lg:justify-between lg:p-14">
        <Image src={image} alt="" fill priority sizes="54vw" className="-z-10 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-navy-deep/90 via-navy-deep/55 to-transparent" />
        <div>
          <Image src={tenant.organisationLogo} alt={tenant.name} width={222} height={32} className="h-3.5 w-auto" />
          <p className="mt-8 max-w-md text-5xl font-extralight leading-tight">{title}</p>
          <p className="mt-4 max-w-sm text-base text-white/90">{text}</p>
        </div>
        <ul className="flex flex-wrap gap-8 text-sm">
          {perks.map(([Icon, label]) => (
            <li key={label} className="flex items-center gap-3">
              <Icon aria-hidden="true" className="size-6" strokeWidth={1.4} /> {label}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-center justify-center px-5 py-10">
        <div className="stagger w-full max-w-md">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-1 text-4xl font-extralight sm:text-5xl">{heading}</h1>
          <p className="mb-6 mt-2 text-muted">{intro}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
