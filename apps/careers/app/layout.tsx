import "@fontsource-variable/figtree";
import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { CookieBanner } from "@/features/consent/consent";
import { DemoProvider } from "@/features/demo-state";
import { tenant } from "@/lib/configuration/tenant";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `Careers at ${tenant.name} | ${tenant.productName}`, template: `%s | ${tenant.productName}` },
  description: tenant.hero.text,
  icons: { icon: tenant.favicon, apple: tenant.appleIcon },
  // Demonstration build with fictional vacancies: keep it out of search engines.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: tenant.colours.primary };

export default function RootLayout({ children }: { children: ReactNode }) {
  const theme = { "--tenant-primary": tenant.colours.primary, "--tenant-secondary": tenant.colours.secondary } as CSSProperties;
  return (
    <html lang="en-ZA" style={theme}>
      <body>
        <a href="#main" className="sr-only z-50 rounded-md bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
          Skip to content
        </a>
        <DemoProvider>{children}</DemoProvider>
        <CookieBanner />
        <ScrollReveal />
      </body>
    </html>
  );
}
