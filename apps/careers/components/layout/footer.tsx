import Link from "next/link";
import { tenant } from "@/lib/configuration/tenant";
import { Logo } from "./logo";

const links = [{ label: "Explore Opportunities", href: "/opportunities" }, ...tenant.navigation];

export function Footer() {
  return (
    <footer className="bg-linear-to-r from-navy-deep via-navy to-navy-deep text-white">
      <div className="container-page py-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Logo tone="white" />
            <p className="text-xs uppercase tracking-[0.2em] text-white/70">
              Powered by <span className="font-bold text-white">{tenant.name}</span>
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-col gap-x-12 sm:flex-row sm:flex-wrap">
              {links.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="inline-flex min-h-11 items-center text-sm hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-6 flex flex-col gap-3 border-t border-white/20 pt-4 text-xs text-white/80 sm:flex-row sm:justify-between">
          <p>{tenant.footer.legal}</p>
          <ul className="flex flex-wrap gap-x-5">
            {tenant.footer.links.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-6 items-center hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
