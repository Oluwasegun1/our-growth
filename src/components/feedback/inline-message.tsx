import * as React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export type InlineMessageTone = "success" | "error" | "warning" | "info";

export interface InlineMessageProps {
  tone?: InlineMessageTone;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

const TONE_STYLES: Record<
  InlineMessageTone,
  { container: string; icon: typeof Info; iconClass: string }
> = {
  success: {
    container: "border-success/25 bg-success-subtle text-text-primary",
    icon: CheckCircle2,
    iconClass: "text-success",
  },
  error: {
    container: "border-danger/30 bg-danger-subtle text-text-primary",
    icon: AlertCircle,
    iconClass: "text-danger",
  },
  warning: {
    container: "border-warning/30 bg-warning-subtle text-text-primary",
    icon: AlertTriangle,
    iconClass: "text-warning",
  },
  info: {
    container: "border-primary/20 bg-primary-subtle text-text-primary",
    icon: Info,
    iconClass: "text-primary",
  },
};

export function InlineMessage({
  tone = "info",
  title,
  children,
  className,
}: InlineMessageProps) {
  const { container, icon: Icon, iconClass } = TONE_STYLES[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-lg border px-4 py-3 text-sm",
        container,
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn("mt-0.5 size-4 shrink-0", iconClass)}
      />
      <div className="space-y-0.5 leading-relaxed">
        {title ? <p className="font-medium text-text-primary">{title}</p> : null}
        <div className="text-text-secondary">{children}</div>
      </div>
    </div>
  );
}
