import type { ReactNode } from "react";
import { PageTransition } from "@/components/motion/page-transition";
import { Header } from "@/components/navigation/header";
import { Footer } from "./footer";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main id="main" className="flex-1">
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer />
    </div>
  );
}
