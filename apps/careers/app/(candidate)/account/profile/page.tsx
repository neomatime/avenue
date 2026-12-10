import { Skeleton } from "@avenue/ui";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CareerProfile } from "@/features/candidate-profile/career-profile";

export const metadata: Metadata = { title: "My Profile" };

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="container-page my-6 h-96" />}>
      <CareerProfile />
    </Suspense>
  );
}
