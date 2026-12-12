import { Suspense } from "react";
import { ScheduleInterview } from "@/features/interviews/schedule";

export default function Page() {
  return (
    <Suspense>
      <ScheduleInterview />
    </Suspense>
  );
}
