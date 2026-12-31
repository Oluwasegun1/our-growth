"use client";

import * as React from "react";
import { PenLine } from "lucide-react";
import { InteractiveCard } from "@/components/cards/interactive-card";
import { CheckInSheet } from "@/components/growth/check-in-sheet";

export function QuickCheckInCard() {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <InteractiveCard
        onClick={() => setOpen(true)}
        icon={<PenLine className="size-4" aria-hidden="true" />}
        title="Take a quiet evening check-in"
        description="Three optional prompts, one at a time, with your choice of privacy."
      />
      <CheckInSheet open={open} onOpenChange={setOpen} />
    </>
  );
}
