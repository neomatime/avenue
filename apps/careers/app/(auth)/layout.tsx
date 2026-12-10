import type { ReactNode } from "react";
import { Header } from "@/components/navigation/header";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <Header />
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
    </div>
  );
}
