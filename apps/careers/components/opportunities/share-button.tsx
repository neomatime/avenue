"use client";

import { buttonClass } from "@avenue/ui";
import { Share2 } from "lucide-react";
import { useState } from "react";

export function ShareButton({ title }: { title: string }) {
  const [message, setMessage] = useState("");

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setMessage("Link copied to your clipboard.");
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") setMessage("Copy the address from your browser to share this role.");
    }
  };

  return (
    <>
      <button type="button" onClick={share} className={buttonClass({ variant: "outline" })}>
        <Share2 aria-hidden="true" className="size-4.5" /> Share Opportunity
      </button>
      <p role="status" className="text-center text-xs text-muted empty:hidden">
        {message}
      </p>
    </>
  );
}
