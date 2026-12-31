import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  HeartHandshake,
  Lock,
} from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { AppButton } from "@/components/ui/app-button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const PILLARS = [
  {
    icon: Compass,
    title: "Intentional goals & daily rhythm",
    description:
      "Shape personal and shared commitments across faith, Master's studies, habits, and career without noisy productivity dashboards.",
  },
  {
    icon: BookOpen,
    title: "Reading & thoughtful conversation",
    description:
      "Keep notes on books you read together, questions worth revisiting, and weekly reflections that deepen understanding.",
  },
  {
    icon: HeartHandshake,
    title: "Private by default, shared by choice",
    description:
      "Every reflection and goal carries clear visibility controls — built for two partners growing side by side.",
  },
] as const;

export default function WelcomePage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-text-primary">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-5 sm:px-6">
        <BrandMark />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <AppButton asChild variant="ghost" size="sm">
            <Link href="/sign-in">Sign in</Link>
          </AppButton>
          <AppButton asChild variant="outline" size="sm">
            <Link href="/sign-up">Start notebook</Link>
          </AppButton>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-16">
        <section aria-labelledby="welcome-heading" className="space-y-6">
          <Badge variant="outline" className="gap-1.5 px-3 py-1">
            <Lock className="size-3 text-primary" aria-hidden="true" />
            <span>Private · Two-partner workspace</span>
          </Badge>

          <div className="space-y-4">
            <h1
              id="welcome-heading"
              className="font-serif text-4xl font-medium leading-[1.15] tracking-tight text-text-primary sm:text-5xl"
            >
              Growing Together,
              <br />
              Building Intentionally.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
              Our Growth is a quiet, shared personal development notebook for
              two partners — a place to tend spiritual life, academic ambitions,
              reading, habits, and meaningful conversation with steady
              accountability.
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
            <AppButton asChild size="lg">
              <Link href="/sign-up">
                <span>Start a shared notebook</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </AppButton>
            <AppButton asChild variant="outline" size="lg">
              <Link href="/sign-in">Sign in to your account</Link>
            </AppButton>
          </div>

          <p className="text-sm text-text-secondary">
            Received an invitation code from your partner?{" "}
            <Link
              href="/invite"
              className="font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
            >
              Accept your invitation
            </Link>
            .
          </p>
        </section>

        <Separator className="my-12" />

        <section aria-label="What Our Growth supports">
          <div className="grid gap-6 sm:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-lg border border-border bg-surface p-5"
                >
                  <div className="mb-3 flex size-9 items-center justify-center rounded-md bg-primary-subtle text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                  </div>
                  <h2 className="font-serif text-base font-medium text-text-primary">
                    {pillar.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-6 text-xs text-text-secondary sm:px-6">
        <p>Our Growth · Private by design. Built for intentional partnership.</p>
        <div className="flex items-center gap-4">
          <Link href="/invite" className="hover:text-text-primary">
            Accept invite
          </Link>
          <Link href="/sign-in" className="hover:text-text-primary">
            Sign in
          </Link>
        </div>
      </footer>
    </div>
  );
}
