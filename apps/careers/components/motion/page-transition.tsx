"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, ViewTransition, type ReactNode } from "react";

// False until the first page has mounted, so the initial load paints without any delay.
let navigated = false;

function Page({ children }: { children: ReactNode }) {
  const [enter] = useState(() => navigated);
  useEffect(() => {
    navigated = true;
  }, []);
  return <div className={enter ? "page-enter" : undefined}>{children}</div>;
}

/** Eases each new page in rather than snapping to it. */
export function PageTransition({ children }: { children: ReactNode }) {
  const path = usePathname();
  return (
    <ViewTransition key={path} enter="page-arrive" exit="page-leave" default="none">
      <Page>{children}</Page>
    </ViewTransition>
  );
}
