import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { AppButton } from "@/components/ui/app-button";
import { Badge } from "@/components/ui/badge";

export default function WelcomePage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-text-primary">
      <header className="mx-auto flex w-full max-w-xl items-center justify-between px-4 py-5 sm:px-6">
        <BrandMark />
        <ThemeToggle />
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-12 sm:px-6">
        <section aria-labelledby="welcome-heading" className="space-y-6">
          <Badge variant="outline" className="w-fit gap-1.5 px-3 py-1">
            <Lock className="size-3 text-primary" aria-hidden="true" />
            <span>Private · Invite-only</span>
          </Badge>

          <div className="space-y-3">
            <p className="type-caption font-medium uppercase tracking-wider text-text-muted">
              Our Growth
            </p>
            <h1
              id="welcome-heading"
              className="font-serif text-4xl font-medium leading-[1.15] tracking-tight text-text-primary sm:text-5xl"
            >
              Growing Together,
              <br />
              Building Intentionally.
            </h1>
          </div>

          <p className="max-w-md text-base leading-relaxed text-text-secondary">
            A quiet, private personal development notebook for two partners —
            built for shared goals, daily commitments, reading, and thoughtful
            reflection.
          </p>

          <div className="pt-2">
            <AppButton asChild size="lg" rightIcon={<ArrowRight />}>
              <Link href="/sign-in">Sign in</Link>
            </AppButton>
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-xl px-4 py-6 text-xs text-text-muted sm:px-6">
        Our Growth · Access is by invitation only.
      </footer>
    </div>
  );
}
