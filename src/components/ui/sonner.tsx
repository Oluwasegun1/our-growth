"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster({ ...props }: ToasterProps) {
  const { theme = "system" } = useTheme();
  const resolvedTheme =
    theme === "light" || theme === "dark" || theme === "system"
      ? theme
      : "system";

  return (
    <Sonner
      theme={resolvedTheme}
      toastOptions={{
        classNames: {
          toast:
            "rounded-lg border border-line bg-surface text-ink font-sans shadow-sm",
          description: "text-muted-ink",
          actionButton: "bg-primary text-primary-foreground rounded-md",
          cancelButton: "bg-surface-subtle text-ink rounded-md",
        },
      }}
      {...props}
    />
  );
}
