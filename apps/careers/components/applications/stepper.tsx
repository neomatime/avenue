import { cn } from "@avenue/ui";
import { Check } from "lucide-react";

export const applicationSteps = ["Personal Information", "Experience & Qualifications", "Review & Submit"];

export function Stepper({ current }: { current: number }) {
  return (
    <ol aria-label="Application progress" className="flex items-start gap-2 sm:items-center sm:gap-4">
      {applicationSteps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} aria-current={active ? "step" : undefined} className="flex flex-1 flex-col items-center gap-1 text-center last:flex-none sm:flex-row sm:gap-3 sm:text-left sm:last:flex-none">
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors duration-500",
                active ? "border-blue bg-blue text-white" : done ? "border-blue bg-white text-blue" : "border-line-strong bg-white",
              )}
            >
              {done ? <Check aria-hidden="true" className="size-4" /> : i + 1}
            </span>
            <span className={cn("text-xs sm:text-sm", active && "font-semibold")}>
              {label}
              {done && <span className="sr-only"> (completed)</span>}
            </span>
            {i < applicationSteps.length - 1 && <span aria-hidden="true" className={cn("hidden h-px flex-1 transition-colors duration-700 ease-glide sm:block", done ? "bg-blue" : "bg-line-strong/40")} />}
          </li>
        );
      })}
    </ol>
  );
}
