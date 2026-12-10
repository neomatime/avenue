"use client";

import { Overlay, buttonClass, cn } from "@avenue/ui";
import { ArrowRight, Bell, Bookmark, Briefcase, ChevronDown, CircleHelp, Clock, MapPin, Menu, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/layout/logo";
import { useDemo } from "@/features/demo-state";
import { tenant } from "@/lib/configuration/tenant";
import { categories } from "@/lib/mock-data/categories";
import { accountLinks } from "./account-links";

const browse = [
  { label: "All Opportunities", href: "/opportunities", icon: Briefcase },
  { label: "Featured Opportunities", href: "/opportunities/featured", icon: Star },
  { label: "Recently Added", href: "/opportunities/recently-added", icon: Clock },
  { label: "Saved Opportunities", href: "/opportunities/saved", icon: Bookmark },
];

const cities = ["Johannesburg", "Pretoria", "Cape Town", "Durban", "Rustenburg"];
const byLocation = [
  { label: "All Locations", href: "/opportunities" },
  ...cities.map((city) => ({ label: city, href: `/opportunities?location=${encodeURIComponent(city)}` })),
  { label: "Other Locations", href: "/opportunities?location=Other" },
];

const menuLink = "nudge flex min-h-8 items-center justify-between gap-3 rounded-sm text-sm transition-colors duration-300 hover:text-blue";

function MegaMenu({ onNavigate }: { onNavigate: () => void }) {
  const heading = "eyebrow mb-4";
  return (
    <div
      id="explore-menu"
      className="absolute inset-x-0 top-full animate-menu"
      onClick={(event) => (event.target as HTMLElement).closest("a") && onNavigate()}
    >
      <div className="container-page">
        <div className="stagger grid grid-cols-[1.1fr_1.1fr_1fr_1.2fr] gap-8 rounded-b-lg border border-line bg-white p-7 shadow-raised">
          <div>
            <p className={heading}>Browse opportunities</p>
            <ul className="space-y-2">
              {browse.map(({ label, href, icon: Icon }) => (
                <li key={href}>
                  <Link href={href} className={menuLink}>
                    <span className="flex items-center gap-3">
                      <Icon aria-hidden="true" className="size-4.5" />
                      {label}
                    </span>
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-l border-line pl-8">
            <p className={heading}>Browse by category</p>
            <ul>
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link href={`/categories/${category.slug}`} className={menuLink}>
                    {category.name}
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-l border-line pl-8">
            <p className={heading}>Browse by location</p>
            <ul>
              {byLocation.map((item, i) => (
                <li key={item.label}>
                  <Link href={item.href} className={menuLink}>
                    <span className={cn("flex items-center gap-2", i > 0 && "pl-6")}>
                      {i === 0 && <MapPin aria-hidden="true" className="size-4" />}
                      {item.label}
                    </span>
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="zoom relative overflow-hidden rounded-lg bg-navy p-5 text-white">
            <Image src="/images/panel-dark.webp" alt="" fill sizes="280px" className="object-cover" />
            <div className="relative flex h-full flex-col items-start justify-between gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest">Featured</p>
                <p className="mt-2 text-2xl font-light leading-tight">Strategic opportunities at {tenant.name}.</p>
              </div>
              <Link href="/opportunities/featured" className={buttonClass({ variant: "inverse", size: "sm" })}>
                View Featured Roles <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function UserMenu() {
  const { profile, setSignedIn } = useDemo();
  const [open, setOpen] = useState(false);
  return (
    <div className="relative flex items-center gap-3" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <Link href="/account/notifications" className="relative inline-flex size-11 items-center justify-center rounded-md hover:bg-ice-soft">
        <Bell aria-hidden="true" className="size-5" />
        <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-blue" />
        <span className="sr-only">Notifications, 1 unread</span>
      </Link>
      <button type="button" aria-expanded={open} aria-controls="user-menu" onClick={() => setOpen(!open)} className="flex min-h-11 items-center gap-2 rounded-md border-l border-line pl-3 text-sm font-medium">
        <Image src={profile.avatar} alt="" width={32} height={32} className="rounded-full" />
        <span className="max-xl:sr-only">
          {profile.firstName} {profile.lastName}
        </span>
        <ChevronDown aria-hidden="true" className="size-4" />
      </button>
      {open && (
        <ul id="user-menu" className="absolute right-0 top-full z-10 mt-2 w-56 animate-menu rounded-lg border border-line bg-white py-2 shadow-raised">
          {accountLinks.map(({ label, href }) => (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)} className="block px-4 py-2 text-sm transition-colors duration-300 hover:bg-ice-soft">
                {label}
              </Link>
            </li>
          ))}
          <li className="mt-2 border-t border-line pt-2">
            <Link
              href="/"
              onClick={() => {
                setSignedIn(false);
                setOpen(false);
              }}
              className="block px-4 py-2 text-sm transition-colors duration-300 hover:bg-ice-soft"
            >
              Sign out
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}

function MobileMenu({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const link = "flex min-h-11 items-center text-base";
  const summary = "flex min-h-11 cursor-pointer items-center justify-between font-medium [&::-webkit-details-marker]:hidden";
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex size-11 items-center justify-center rounded-md lg:hidden" aria-haspopup="dialog">
        <Menu aria-hidden="true" className="size-6" />
        <span className="sr-only">Open menu</span>
      </button>
      <Overlay open={open} onOpenChange={setOpen} title="Menu" variant="drawer">
        <nav aria-label="Mobile" onClick={(event) => (event.target as HTMLElement).closest("a") && setOpen(false)} className="divide-y divide-line">
          <details>
            <summary className={summary}>
              Explore Opportunities <ChevronDown aria-hidden="true" className="size-4" />
            </summary>
            <ul className="pb-3 pl-3">
              {browse.map((item) => (
                <li key={item.href}>
                  <Link className={link} href={item.href}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
          <details>
            <summary className={summary}>
              Categories <ChevronDown aria-hidden="true" className="size-4" />
            </summary>
            <ul className="pb-3 pl-3">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link className={link} href={`/categories/${c.slug}`}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
          <details>
            <summary className={summary}>
              Locations <ChevronDown aria-hidden="true" className="size-4" />
            </summary>
            <ul className="pb-3 pl-3">
              {byLocation.map((item) => (
                <li key={item.label}>
                  <Link className={link} href={item.href}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
          {tenant.navigation.map((item) => (
            <Link key={item.href} className={cn(link, "font-medium")} href={item.href}>
              {item.label}
            </Link>
          ))}
          {signedIn ? (
            accountLinks.map((item) => (
              <Link key={item.href} className={link} href={item.href}>
                {item.label}
              </Link>
            ))
          ) : (
            <Link className={cn(link, "font-medium")} href="/sign-in">
              Sign In
            </Link>
          )}
        </nav>
        <Link href="/opportunities" onClick={() => setOpen(false)} className={buttonClass({ className: "mt-6 w-full" })}>
          Find Opportunities <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </Overlay>
    </>
  );
}

/** `focused` is the reduced header used on the application confirmation screen. */
export function Header({ focused = false }: { focused?: boolean }) {
  const pathname = usePathname();
  const { signedIn } = useDemo();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const ref = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const showUser = signedIn || pathname.startsWith("/account");

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenAt(null);
      trigger.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpenAt(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const navLink = (active: boolean) =>
    cn("flex h-full items-center gap-1.5 border-b-2 text-sm font-medium transition-colors duration-300 hover:text-blue", active ? "border-blue text-blue" : "border-transparent hover:border-blue/40");

  return (
    <header ref={ref} className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        {focused ? (
          <Link href="/help" className="flex min-h-11 items-center gap-2 text-sm">
            <CircleHelp aria-hidden="true" className="size-4.5" /> Need help?
          </Link>
        ) : (
          <>
            <nav aria-label="Main" className="hidden h-full items-center gap-5 lg:flex xl:gap-10">
              <button ref={trigger} type="button" aria-expanded={open} aria-controls="explore-menu" onClick={() => setOpenAt(open ? null : pathname)} className={navLink(open)}>
                Explore Opportunities
                <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform duration-500 ease-glide", open && "rotate-180")} />
              </button>
              {tenant.navigation.map((item) => (
                <Link key={item.href} href={item.href} aria-current={pathname.startsWith(item.href) ? "page" : undefined} className={navLink(pathname.startsWith(item.href))}>
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <div className="hidden h-16 items-center gap-4 lg:flex">
                {showUser ? (
                  <UserMenu />
                ) : (
                  <>
                    <Link href="/sign-in" className={navLink(pathname === "/sign-in")}>
                      Sign In
                    </Link>
                    <Link href="/opportunities" className={buttonClass({ size: "sm", className: "max-xl:hidden" })}>
                      Find Opportunities <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  </>
                )}
              </div>
              <MobileMenu signedIn={showUser} />
            </div>
          </>
        )}
      </div>
      {open && <MegaMenu onNavigate={() => setOpenAt(null)} />}
    </header>
  );
}
