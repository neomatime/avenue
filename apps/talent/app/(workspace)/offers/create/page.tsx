import { Suspense } from "react";
import { CreateOffer } from "@/features/offers/offers";

export default function Page() {
  return (
    <Suspense>
      <CreateOffer />
    </Suspense>
  );
}
