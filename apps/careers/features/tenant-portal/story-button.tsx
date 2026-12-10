"use client";

import { Overlay, buttonClass } from "@avenue/ui";
import { CirclePlay } from "lucide-react";
import { useState } from "react";

export function StoryButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={buttonClass({ variant: "ghost" })}>
        <CirclePlay aria-hidden="true" className="size-6" strokeWidth={1.5} /> Watch Our People Story
      </button>
      <Overlay open={open} onOpenChange={setOpen} title="Our people story" description="The film has not been supplied yet. It will play here once the approved video is available.">
        <button type="button" onClick={() => setOpen(false)} className={buttonClass()}>
          Close
        </button>
      </Overlay>
    </>
  );
}
