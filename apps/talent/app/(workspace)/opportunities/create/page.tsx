import { Suspense } from "react";
import { OpportunityEditor } from "@/features/opportunities/editor";

export default function Page() {
  return (
    <Suspense>
      <OpportunityEditor />
    </Suspense>
  );
}
