import "@fontsource-variable/figtree";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/components/layout/shell";
import { StoreProvider } from "@/lib/mock-services/store";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "AVENUE Talent", template: "%s | AVENUE Talent" },
  description: "Recruitment management demonstration with fictional data.",
  icons: { icon: "/brand/icon.png" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0b2742" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-ZA">
      <body>
        <a href="#main" className="sr-only z-[80] rounded-md bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
          Skip to content
        </a>
        <StoreProvider>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
