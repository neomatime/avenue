import { Badge, Reveal, cn } from "@avenue/ui";
import { Calendar, Check, FileSearch, Flag, Inbox, Users } from "lucide-react";
import type { CSSProperties } from "react";
import { statusSteps } from "@/lib/mock-data/types";

const details = [
  { icon: Inbox, text: "We’ve received your application." },
  { icon: FileSearch, text: "Our team will review your application and assess your fit." },
  { icon: Users, text: "We’ll get in touch if you’re shortlisted for the next stage." },
  { icon: Calendar, text: "Have a meaningful conversation with our team." },
  { icon: Flag, text: "We’ll let you know the outcome as soon as possible." },
];

/** Candidate-safe status only. Steps up to `current` have been reached. */
export function StatusTimeline({ current }: { current: number }) {
  return (
    <Reveal as="ol" className="grid gap-5 md:grid-cols-5 md:gap-3">
      {statusSteps.map((label, i) => {
        const { icon: Icon, text } = details[i]!;
        const reached = i <= current;
        return (
          <li key={label} style={{ "--i": i } as CSSProperties} aria-current={i === current ? "step" : undefined} className="relative flex gap-4 md:block md:text-center">
            {i < statusSteps.length - 1 && <span aria-hidden="true" className={cn("grow-x absolute left-1/2 top-6 hidden h-px w-full md:block", i < current ? "bg-blue" : "bg-blue/25")} />}
            <span className={cn("arrive relative mx-0 flex size-12 shrink-0 items-center justify-center rounded-full border md:mx-auto", reached ? "border-blue bg-blue text-white" : "border-blue/30 bg-white text-blue")}>
              {reached ? <Check aria-hidden="true" className="size-5" /> : <Icon aria-hidden="true" className="size-5" />}
            </span>
            <div>
              <h3 className="text-sm font-semibold md:mt-3">{label}</h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
              {reached && <Badge tone={i === current && i > 0 ? "ice" : "success"} className="mt-2 uppercase">{i === current && i > 0 ? "Current" : "Complete"}</Badge>}
            </div>
          </li>
        );
      })}
    </Reveal>
  );
}
