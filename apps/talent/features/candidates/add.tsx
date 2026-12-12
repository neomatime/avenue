"use client";

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/ui/page";
import { CandidateForm } from "./form";

export function AddCandidate() {
  const router = useRouter();
  return (
    <>
      <PageHeader crumbs={[{ label: "Candidates", href: "/candidates" }, { label: "Add Candidate" }]} title="Add Candidate" description="Create a candidate profile with key details, documents and source." />
      <div className="max-w-4xl">
        <CandidateForm onDone={(id) => router.push(`/candidates/${id}`)} />
      </div>
    </>
  );
}
