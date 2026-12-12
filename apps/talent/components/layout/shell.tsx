"use client";

import * as Dialog from "@radix-ui/react-dialog";
import * as Menu from "@radix-ui/react-dropdown-menu";
import * as Popover from "@radix-ui/react-popover";
import { Bell, ChevronDown, CircleHelp, LogOut, Menu as MenuIcon, RotateCcw, Search, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, ViewTransition, type ReactNode } from "react";
import { cn } from "@avenue/ui";
import { Avatar } from "@/components/ui/page";
import { Sidebar } from "@/components/navigation/sidebar";
import { activeHref, roleLabels, visibleNavigation } from "@/lib/configuration/navigation";
import { candidateOf, fullName, roleOf } from "@/lib/mock-services/logic";
import { endSession } from "@/lib/mock-services/session";
import { useStore } from "@/lib/mock-services/store";
import type { RoleId } from "@/lib/mock-data/types";

const iconButton = "inline-flex size-10 shrink-0 items-center justify-center rounded-md text-ink transition-colors hover:bg-ice-soft";
const panel = "z-50 animate-menu rounded-lg border border-line bg-white text-sm text-ink shadow-raised";

function GlobalSearch() {
  const { db, role } = useStore();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const term = query.trim().toLowerCase();
  const allowed = role !== "interviewer";
  const results =
    term.length < 2 || !allowed
      ? []
      : [
          ...db.candidates.filter((c) => `${fullName(c)} ${c.ref}`.toLowerCase().includes(term)).slice(0, 4).map((c) => ({ href: `/candidates/${c.id}`, title: fullName(c), detail: `Candidate · ${c.ref}` })),
          ...db.opportunities.filter((o) => `${o.title} ${o.ref}`.toLowerCase().includes(term)).slice(0, 4).map((o) => ({ href: `/opportunities/${o.id}`, title: o.title, detail: `Opportunity · ${o.ref}` })),
          ...db.applications.filter((a) => a.ref.toLowerCase().includes(term)).slice(0, 4).map((a) => ({ href: `/applications/${a.id}`, title: `${fullName(candidateOf(db, a))}: ${roleOf(db, a).title}`, detail: `Application · ${a.ref}` })),
        ];

  const go = (href: string) => {
    setQuery("");
    router.push(href);
  };

  return (
    <search
      className="relative hidden max-w-xl flex-1 sm:block"
      onKeyDown={(event) => {
        const links = [...(list.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
        const at = links.indexOf(document.activeElement as HTMLButtonElement);
        if (event.key === "Escape") {
          setQuery("");
          input.current?.focus();
        } else if (event.key === "ArrowDown" && links.length) {
          event.preventDefault();
          links[Math.min(at + 1, links.length - 1)]?.focus();
        } else if (event.key === "ArrowUp" && links.length) {
          event.preventDefault();
          if (at <= 0) input.current?.focus();
          else links[at - 1]?.focus();
        }
      }}
    >
      <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
      <input
        ref={input}
        type="search"
        aria-label="Search candidates, opportunities or reference numbers"
        placeholder="Search candidates, opportunities, or reference numbers…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && results[0] && go(results[0].href)}
        className="min-h-10 w-full rounded-md border border-line bg-canvas pl-10 pr-16 text-sm placeholder:text-muted focus:border-navy focus:bg-white"
      />
      <kbd aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-line bg-white px-1.5 py-0.5 text-[0.6875rem] text-muted lg:block">
        Ctrl + K
      </kbd>
      {term.length >= 2 && (
        <div className={cn(panel, "absolute inset-x-0 top-full mt-1 max-h-96 overflow-y-auto p-1")}>
          <p role="status" className="sr-only">
            {results.length} results
          </p>
          {results.length ? (
            <ul ref={list}>
              {results.map((r) => (
                <li key={r.href}>
                  <button type="button" onClick={() => go(r.href)} className="block w-full rounded-md px-3 py-2 text-left hover:bg-ice-soft focus:bg-ice-soft">
                    <span className="block font-medium">{r.title}</span>
                    <span className="block text-xs text-muted">{r.detail}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-3 text-muted">{allowed ? "Nothing matches that search." : "Search is limited for the Interviewer role."}</p>
          )}
        </div>
      )}
    </search>
  );
}

function Notifications() {
  const { db } = useStore();
  const [seen, setSeen] = useState(false);
  const latest = db.audit.slice(0, 5);
  return (
    <Popover.Root onOpenChange={(open) => open && setSeen(true)}>
      <Popover.Trigger className={cn(iconButton, "relative")} aria-label={seen ? "Notifications" : "Notifications, new activity"}>
        <Bell aria-hidden="true" className="size-5" strokeWidth={1.6} />
        {!seen && <span aria-hidden="true" className="absolute right-2.5 top-2.5 size-2 rounded-full bg-danger" />}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content aria-label="Notifications" align="end" sideOffset={6} collisionPadding={8} className={cn(panel, "w-80 p-3")}>
          <p className="mb-2 font-semibold">Recent activity</p>
          <ul className="space-y-2">
            {latest.map((entry) => (
              <li key={entry.id}>
                <span className="block">
                  {entry.action}: {entry.record}
                </span>
                <span className="block text-xs text-muted">{entry.user}</span>
              </li>
            ))}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function Help() {
  return (
    <Popover.Root>
      <Popover.Trigger className={cn(iconButton, "hidden sm:inline-flex")} aria-label="Help">
        <CircleHelp aria-hidden="true" className="size-5" strokeWidth={1.6} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content aria-label="Help" align="end" sideOffset={6} collisionPadding={8} className={cn(panel, "w-72 space-y-2 p-4")}>
          <p className="font-semibold">About this demonstration</p>
          <p className="text-muted">All records are fictional and held in your browser’s memory. Reloading the page restores the starting data.</p>
          <p className="text-muted">
            Press <kbd className="rounded border border-line px-1">Ctrl</kbd> + <kbd className="rounded border border-line px-1">K</kbd> to search.
          </p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function Account() {
  const { user, role, setRole } = useStore();
  const item = "flex min-h-9 cursor-pointer select-none items-center gap-2 rounded-md px-3 outline-none data-[highlighted]:bg-ice-soft data-[state=checked]:font-semibold data-[state=checked]:text-blue";
  return (
    <Menu.Root>
      <Menu.Trigger className="flex shrink-0 items-center gap-2 rounded-md p-1 text-left hover:bg-ice-soft" aria-label={`Account menu for ${user.name}`}>
        <Avatar name={user.name} />
        <span className="hidden leading-tight md:block">
          <span className="block text-sm font-semibold">{user.name}</span>
          <span className="block text-xs text-muted">{roleLabels[role]}</span>
        </span>
        <ChevronDown aria-hidden="true" className="hidden size-4 md:block" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={6} collisionPadding={8} className={cn(panel, "w-64 p-1")}>
          <div className="px-3 py-2">
            <p className="font-semibold">{user.name}</p>
            <p className="text-xs text-muted">{user.email}</p>
          </div>
          <Menu.Separator className="my-1 h-px bg-line" />
          <Menu.Label className="px-3 py-1 text-xs text-muted">View the demonstration as</Menu.Label>
          <Menu.RadioGroup value={role} onValueChange={(next) => setRole(next as RoleId)}>
            {(Object.keys(roleLabels) as RoleId[]).map((id) => (
              <Menu.RadioItem key={id} value={id} className={item}>
                {roleLabels[id]}
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
          <Menu.Separator className="my-1 h-px bg-line" />
          {/* A full page load is the point: it throws the in-memory records away. */}
          {/* eslint-disable-next-line @next/next/no-location-assign-relative-destination */}
          <Menu.Item className={item} onSelect={() => window.location.assign("/overview")}>
            <RotateCcw aria-hidden="true" className="size-4" /> Reset demonstration data
          </Menu.Item>
          <Menu.Item
            className={item}
            onSelect={() => {
              endSession();
              // A full page load again, so nothing from this visit stays in memory.
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination
              window.location.assign("/sign-in");
            }}
          >
            <LogOut aria-hidden="true" className="size-4" /> Sign out
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

/** Sidebar, header and page area shared by every workspace page. The sign-in page stands alone. */
export function Shell({ children }: { children: ReactNode }) {
  return usePathname() === "/sign-in" ? children : <Workspace>{children}</Workspace>;
}

function Workspace({ children }: { children: ReactNode }) {
  const { role } = useStore();
  const path = usePathname();
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const toggle = (label: string) => setClosed((c) => ({ ...c, [label]: !c[label] }));

  // Direct visits to an area the role cannot see are explained, not shown.
  const active = activeHref(path);
  const permitted = !active || visibleNavigation(role).some((s) => s.items.some((i) => i.href === active || i.children?.some((c) => c.href === active)));

  return (
    <div className="flex min-h-dvh">
      {/* The navy runs the full height of the page while the navigation stays in view. */}
      <aside aria-label="Sidebar" className="rail hidden shrink-0 bg-navy lg:block" data-collapsed={collapsed} inert={collapsed}>
        <div className="rail-inner sticky top-0 h-dvh w-60">
          <Sidebar role={role} closed={closed} onToggle={toggle} />
        </div>
      </aside>

      <Dialog.Root open={drawer} onOpenChange={setDrawer}>
        <div className="flex min-w-0 flex-1 flex-col">
          <header style={{ viewTransitionName: "app-header" }} className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-white px-3 sm:gap-4 sm:px-5">
            <Dialog.Trigger className={cn(iconButton, "lg:hidden")} aria-label="Open navigation">
              <MenuIcon aria-hidden="true" className="size-5" />
            </Dialog.Trigger>
            <button type="button" className={cn(iconButton, "hidden lg:inline-flex")} aria-label={collapsed ? "Show sidebar" : "Hide sidebar"} aria-pressed={collapsed} onClick={() => setCollapsed((c) => !c)}>
              <MenuIcon aria-hidden="true" className="size-5" />
            </button>
            <span className="text-base font-bold tracking-[0.22em] text-navy">HIMARK</span>
            <div className="flex flex-1 justify-center">
              <GlobalSearch />
            </div>
            <Notifications />
            <Help />
            <span aria-hidden="true" className="hidden h-8 w-px bg-line sm:block" />
            <Account />
          </header>
          <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8">
            <ViewTransition key={path} enter="page-arrive" exit="page-leave" default="none">
              <div className="page-enter">
                {permitted ? (
                  children
                ) : (
                  <div className="rounded-lg border border-line bg-white p-10 text-center">
                    <h1 className="text-3xl">Not available to this role</h1>
                    <p className="mt-2 text-sm text-muted">The {roleLabels[role]} role cannot open this area. Change the role from the account menu.</p>
                  </div>
                )}
              </div>
            </ViewTransition>
          </main>
        </div>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 animate-fade bg-navy-deep/50 lg:hidden" />
          <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 drawer-left z-50 w-[min(17rem,86vw)] lg:hidden">
            <Dialog.Title className="sr-only">Navigation</Dialog.Title>
            <Sidebar role={role} closed={closed} onToggle={toggle} onNavigate={() => setDrawer(false)} />
            <Dialog.Close className="absolute right-1 top-1 inline-flex size-10 items-center justify-center rounded-md text-white hover:bg-white/10" aria-label="Close navigation">
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
