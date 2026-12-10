"use client";

import { buttonClass } from "@avenue/ui";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

const stories = [
  { quote: "I’m continuously challenged, supported and trusted to grow here.", name: "Lerato M.", team: "Strategy" },
  { quote: "The problems are real, and the people around me want to solve them well.", name: "Sipho D.", team: "Engineering" },
  { quote: "I was given responsibility early, with a team that had my back.", name: "Ayesha K.", team: "Finance" },
];

export function PeopleStory() {
  const [index, setIndex] = useState(0);
  const story = stories[index]!;
  return (
    <div className="flex flex-col justify-between gap-4 p-6">
      <figure aria-live="polite">
        <p className="eyebrow mb-3">People stories</p>
        <blockquote className="text-xl font-light">“{story.quote}”</blockquote>
        <figcaption className="mt-3 text-sm">
          — <span className="font-semibold">{story.name}</span> | {story.team}
        </figcaption>
      </figure>
      <button type="button" aria-label="Next story" onClick={() => setIndex((index + 1) % stories.length)} className={buttonClass({ variant: "outline", size: "icon", className: "self-end rounded-full" })}>
        <ArrowRight aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
