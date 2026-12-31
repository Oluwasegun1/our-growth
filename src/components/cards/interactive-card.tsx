import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InteractiveCardProps {
  href?: string;
  onClick?: () => void;
  title: string;
  description?: string;
  meta?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export function InteractiveCard({
  href,
  onClick,
  title,
  description,
  meta,
  icon,
  className,
}: InteractiveCardProps) {
  const sharedClassName = cn(
    "group flex w-full items-center justify-between gap-4 rounded-lg border border-border bg-surface p-5 text-left transition-colors duration-[180ms] hover:border-border-strong hover:bg-surface-subtle/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer",
    className,
  );

  const inner = (
    <>
      <div className="flex min-w-0 items-start gap-3.5">
        {icon ? (
          <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-primary">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 space-y-1">
          <h3 className="type-h3 text-text-primary">{title}</h3>
          {description ? (
            <p className="type-body text-text-secondary">{description}</p>
          ) : null}
          {meta ? <div className="pt-1">{meta}</div> : null}
        </div>
      </div>
      <ChevronRight
        aria-hidden="true"
        className="size-4 shrink-0 text-text-muted transition-transform duration-[160ms] group-hover:translate-x-0.5 group-hover:text-text-primary"
      />
    </>
  );

  if (href) {
    return (
      <Link href={href} className={sharedClassName}>
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={sharedClassName}>
      {inner}
    </button>
  );
}
