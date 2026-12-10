"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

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
  return <Page key={usePathname()}>{children}</Page>;
}
