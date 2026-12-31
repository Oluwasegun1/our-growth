# Our Growth — Architecture Overview

This document outlines the initial architectural decisions for **Our Growth** established in Milestone 01 (Project Initialization and Foundation).

---

## 1. Core Architectural Principles

1. **Reading-First Shared Notebook:** The UI prioritizes calm typography (`Newsreader` for editorial headings/reflections, `Figtree` for UI controls), generous breathing room, and a centered `720px` reading column on desktop.
2. **Multi-Workspace Ready, Two-Partner Focused:** While the initial product serves two partners, all domain types and planned database tables are scoped to a `workspace` boundary so additional workspaces can be supported cleanly without rewriting queries or RLS policies.
3. **Invite-Only & Privacy-First:** Public registration is excluded by design. Visibility (`private` vs. `shared`) is modeled as a first-class UI and domain concept from day one.
4. **Strict Type Safety:** TypeScript strict mode is enforced with no `any` usage. Form inputs and environment variables are validated with Zod.

---

## 2. Routing & Layout Strategy

Next.js App Router route groups separate layout concerns cleanly:

- `src/app/page.tsx`: Minimal public Welcome / Landing screen with invite-only framing and sign-in entry point.
- `src/app/(auth)/`: Centered, distraction-free card layout for `/sign-in`, `/invite`, and `/setup`.
- `src/app/(app)/`: Authenticated workspace shell (`AppShell`) wrapping `/dashboard`, `/goals`, `/growth`, `/calendar`, `/reviews`, and `/settings/*`.

### Responsive Shell

- **Desktop (`md` and above):** Compact left navigation rail (`DesktopRail`) with brand mark, quick-add trigger, primary workspace links, theme toggle, settings link, and partner workspace footer, paired with a centered `max-w-[720px]` main reading column.
- **Mobile (`< md`):** Quiet top bar (`MobileTopBar`), five-item bottom navigation (`Today`, `Goals`, `Growth`, `Calendar`, `Reviews`), and a prominent floating `Add` button opening a bottom `Sheet` with `20px` top radius.

---

## 3. Server vs. Client Component Boundaries

- **Server Components by default:** Pages, layouts, headers, static cards (`GoalCard`, `PageHeader`, `SectionHeader`, `EmptyState`), and mock data orchestration remain Server Components.
- **Focused Client Components:** Only interactive islands use `"use client"` — Radix primitives, theme controls (`ThemeToggle`, `AppearancePanel`), form validation previews (`src/features/auth/*`), interactive commitment toggles (`CommitmentsSection`), and Recharts (`WeeklyOverviewChart`).

---

## 4. Design Token & Theme Architecture

All light and dark theme values live as CSS custom properties in `src/app/globals.css` and are mapped into Tailwind CSS v4 via `@theme inline`:

- Semantic tokens (`--background`, `--surface`, `--line`, `--ink`, `--muted-ink`, `--primary`, `--accent`, `--done`, `--attention`, `--destructive`) ensure zero hardcoded colors inside components.
- Red (`--destructive`) is strictly reserved for destructive actions and form validation errors — never for missed activities or incomplete habits.
- `next-themes` manages `light`, `dark`, and `system` preferences with `localStorage` persistence (`our-growth-theme`) and `suppressHydrationWarning` on `<html>`.
- Restrained transitions (`150ms`–`220ms`) automatically respect `prefers-reduced-motion: reduce`.

---

## 5. Feature & Infrastructure Boundaries

- `src/components/ui/`: Generic, reusable shadcn/ui & Radix primitives.
- `src/components/shared/`: Domain-aware reusable UI (e.g., `GoalCard`, `CommitmentRow`, `VisibilityControl`, `StatusBadge`, `HealthChip`, `ProgressIndicator`).
- `src/features/<domain>/`: Feature-specific components, hooks, and data modules.
- `src/lib/`: Cross-cutting infrastructure (`env.ts`, `validation/`, `dates/`, `utils/`, plus reserved `supabase/` and `crypto/` directories for upcoming milestones).
- `supabase/`: Reserved root directory for SQL migrations, Edge Functions, and database tests starting in Milestone 02.
