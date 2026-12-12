"use client";

import { cn, usePresence } from "@avenue/ui";
import { Bookmark, ChevronDown, FileText, LogOut, Settings, ShieldCheck, User, Video } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { Avatar } from "@/components/candidate/avatar";
import { useDemo } from "@/features/demo-state";

export const userLinks = [
  { label: "My Profile", href: "/account/profile", icon: User },
  { label: "My Applications", href: "/account/applications", icon: FileText },
  { label: "Meetings", href: "/account/meetings", icon: Video },
  { label: "Saved Opportunities", href: "/account/saved-opportunities", icon: Bookmark },
  { label: "Account Settings", href: "/account/notifications", icon: Settings },
  { label: "Privacy & Security", href: "/account/privacy", icon: ShieldCheck },
];

const item = "flex min-h-10 items-center gap-3 rounded-md px-3 text-sm transition-colors duration-300";

export function UserMenu() {
  const { profile, setSignedIn } = useDemo();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menu = usePresence(open);
  const trigger = useRef<HTMLButtonElement>(null);
  const name = `${profile.firstName} ${profile.lastName}`;

  return (
    <div
      className="relative"
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        setOpen(false);
        trigger.current?.focus();
      }}
    >
      <button ref={trigger} type="button" aria-expanded={open} aria-controls="user-menu" aria-label={`Account menu for ${name}`} onClick={() => setOpen(!open)} className="flex min-h-11 items-center gap-2 rounded-md">
        <span className="relative">
          <Avatar profile={profile} size={40} />
          <span aria-hidden="true" className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-white bg-success" />
        </span>
        <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform duration-500 ease-glide", open && "rotate-180")} />
      </button>
      {menu.present && (
        <div {...menu.props} id="user-menu" className="absolute right-0 top-full z-50 mt-3 w-64 animate-menu rounded-lg border border-line bg-white p-2 shadow-raised">
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar profile={profile} size={44} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{name}</p>
              <p className="truncate text-xs text-muted">{profile.email}</p>
            </div>
          </div>
          <ul className="mt-1">
            {userLinks.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <Link href={href} onClick={() => setOpen(false)} aria-current={pathname === href ? "page" : undefined} className={cn(item, "nudge", pathname === href ? "bg-ice font-semibold" : "hover:bg-ice-soft")}>
                  <Icon aria-hidden="true" className="size-4.5" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mx-2 my-2 border-t border-line" />
          <Link
            href="/"
            onClick={() => {
              setSignedIn(false);
              setOpen(false);
            }}
            className={cn(item, "text-danger hover:bg-danger-soft")}
          >
            <LogOut aria-hidden="true" className="size-4.5" /> Sign Out
          </Link>
        </div>
      )}
    </div>
  );
}
