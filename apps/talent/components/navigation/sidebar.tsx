"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { cn } from "@avenue/ui";
import { activeHref, visibleNavigation, type NavItem } from "@/lib/configuration/navigation";
import type { RoleId } from "@/lib/mock-data/types";

type Props = { role: RoleId; closed: Record<string, boolean>; onToggle: (label: string) => void; onNavigate?: () => void };

const row = "flex w-full items-center gap-3 rounded-md px-3 text-[0.8125rem] transition-colors duration-300";
const current = "bg-blue text-white";
const idle = "text-white/85 hover:bg-white/10 hover:text-white";

function Item({ item, index, active, open, onToggle, onNavigate }: { item: NavItem; index: number; active: string; open: boolean; onToggle: () => void; onNavigate?: () => void }) {
  const Icon = item.icon;
  const order = { "--i": index } as CSSProperties;
  if (!item.children) {
    return (
      <li className="rail-item" style={order}>
        <Link href={item.href} onClick={onNavigate} aria-current={active === item.href ? "page" : undefined} className={cn(row, "min-h-8", active === item.href ? current : idle)}>
          <Icon aria-hidden="true" strokeWidth={1.6} className="size-4 shrink-0" />
          {item.label}
        </Link>
      </li>
    );
  }
  const within = item.children.some((child) => child.href === active);
  const id = `nav-${item.label.replaceAll(/\W+/g, "-").toLowerCase()}`;
  return (
    <li className="rail-item" style={order}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle} className={cn(row, "min-h-8", within && !open ? current : idle)}>
        <Icon aria-hidden="true" strokeWidth={1.6} className="size-4 shrink-0" />
        <span className="flex-1 text-left">{item.label}</span>
        <ChevronDown aria-hidden="true" className={cn("size-3.5 transition-transform duration-500 ease-cinema", open && "rotate-180")} />
      </button>
      <div id={id} className="fold" data-open={open} inert={!open}>
      <ul>
        {item.children.map((child, i) => (
          <li key={child.href} className={i === 0 ? "pt-0.5" : undefined} style={{ "--j": i } as CSSProperties}>
            <Link href={child.href} onClick={onNavigate} aria-current={active === child.href ? "page" : undefined} className={cn(row, "min-h-[1.625rem] pl-10", active === child.href ? current : idle)}>
              {child.label}
            </Link>
          </li>
        ))}
      </ul>
      </div>
    </li>
  );
}

function Category({ label }: { label: string }) {
  return (
    <p className="mb-1 flex items-center gap-2 px-3 pt-3 text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-pale">
      {label}
      <span aria-hidden="true" className="h-px flex-1 bg-white/15" />
    </p>
  );
}

/** The one AVENUE Talent sidebar, used on every page and in the mobile drawer. */
export function Sidebar({ role, closed, onToggle, onNavigate }: Props) {
  const active = activeHref(usePathname());
  const sections = visibleNavigation(role);
  const system = sections.find((s) => s.label === "System");
  const order = sections.flatMap((s) => s.items.map((item) => item.label));
  const list = (items: NavItem[]) => (
    <ul className="space-y-0.5">
      {items.map((item) => (
        <Item key={item.label} index={order.indexOf(item.label)} item={item} active={active} open={!closed[item.label]} onToggle={() => onToggle(item.label)} onNavigate={onNavigate} />
      ))}
    </ul>
  );

  return (
    <div data-sidebar className="flex h-full flex-col bg-navy text-white">
      <div className="flex shrink-0 flex-col items-center px-4 pb-1 pt-4">
        <Link href="/overview" onClick={onNavigate} className="flex flex-col items-center">
          <span className="sr-only">AVENUE Talent, powered by HIMARK. Go to Overview.</span>
          <Image src="/brand/avenue-wordmark-white.png" alt="" width={132} height={44} priority className="h-11 w-auto" />
          <span aria-hidden="true" className="-mt-1.5 text-[0.625rem] font-medium tracking-[0.55em] text-white/90">
            TALENT
          </span>
        </Link>
        <span aria-hidden="true" className="my-2 h-px w-28 bg-white/20" />
        <p aria-hidden="true" className="text-[0.625rem] text-white/80">
          Powered by <span className="font-bold tracking-[0.12em]">HIMARK</span>
        </p>
      </div>
      <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col">
        <div className="fade-end min-h-0 flex-1 overflow-y-auto px-3 pb-6">
          {sections
            .filter((section) => section !== system)
            .map((section) => (
              <div key={section.label}>
                <Category label={section.label} />
                {list(section.items)}
              </div>
            ))}
        </div>
        {system && (
          <div className="max-h-[45%] shrink-0 overflow-y-auto border-t border-white/15 px-3 pb-3">
            <Category label={system.label} />
            {list(system.items)}
          </div>
        )}
      </nav>
    </div>
  );
}
