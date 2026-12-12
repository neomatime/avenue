import { Suspense } from "react";
import { CandidateProfile } from "@/features/candidates/profile";

export default function Page() {
  return (
    <Suspense>
      <CandidateProfile />
    </Suspense>
  );
}
