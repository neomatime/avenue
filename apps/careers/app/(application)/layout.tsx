import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";

/** The wizard renders its own header so the confirmation screen can use the focused one. */
export default function ApplicationLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      {children}
      <Footer />
    </div>
  );
}
