# Our Growth

**Growing Together, Building Intentionally.**

Our Growth is a private personal development and shared accountability notebook designed for two partners. Rather than feeling like a conventional productivity dashboard, it is crafted as a calm, warm, reading-focused shared notebook for setting individual and shared goals, tracking daily commitments, tending spiritual and academic growth (including Master's studies), reading and discussing books, and reviewing progress weekly and monthly.

The architecture is designed to start with a private two-person workspace while remaining cleanly extensible to additional workspaces in the future.

---

## Technology Stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4 |
| UI Primitives | shadcn/ui + Radix UI |
| Icons | Lucide React |
| Validation | Zod |
| Server State | TanStack Query |
| Charts | Recharts |
| Typography | Newsreader & Figtree (`next/font/google`) |
| Theme Support | `next-themes` (Light, Dark, System) |
| Backend & Auth (planned) | Supabase + PostgreSQL + Supabase Auth |
| Hosting Target | Vercel |
| PWA Target (planned) | Serwist |

---

## Prerequisites

- **Node.js** 20.9+ (developed on Node v24)
- **npm** 10+
- A **Supabase** account and project (required starting in Milestone 02 — not required for Milestone 01)

---

## Installation

1. Clone the repository and enter the project directory:

   ```bash
   git clone <repository-url>
   cd our-growth
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy the environment variable template:

   ```bash
   cp .env.example .env.local
   ```

   No real credentials are required to run Milestone 01 locally.

---

## Local Development Commands

```bash
# Start the local Next.js development server (http://localhost:3000)
npm run dev

# Run TypeScript strict type-checking
npm run typecheck

# Run ESLint
npm run lint

# Create a production build
npm run build

# Start the production server after building
npm run start
```

---

## Project Structure

```text
our-growth/
├── docs/
│   └── architecture.md          # Architectural decisions & boundaries
├── public/
│   └── icons/                   # App & future PWA icons
├── src/
│   ├── app/
│   │   ├── (auth)/              # Invite-only auth screens (sign-in, invite, setup)
│   │   ├── (app)/               # Authenticated workspace shell & screens
│   │   │   ├── dashboard/       # Today dashboard preview (sample data)
│   │   │   ├── goals/           # Goals route placeholder
│   │   │   ├── growth/          # Growth route placeholder
│   │   │   ├── calendar/        # Calendar route placeholder
│   │   │   ├── reviews/         # Reviews route placeholder
│   │   │   └── settings/        # Profile, Appearance, Notifications, Privacy, Account
│   │   ├── globals.css          # Tailwind v4 & Our Growth design tokens
│   │   ├── layout.tsx           # Root layout, Newsreader & Figtree fonts, providers
│   │   └── page.tsx             # Invite-only Welcome / Landing page
│   ├── components/
│   │   ├── layout/              # Desktop rail, mobile nav, quick-add sheet, AppShell
│   │   ├── shared/              # Domain & layout components (GoalCard, CommitmentRow, etc.)
│   │   └── ui/                  # Reusable shadcn/ui & Radix primitives
│   ├── features/                # Feature-sliced modules (auth, dashboard, settings, ...)
│   ├── hooks/                   # Shared React hooks
│   ├── lib/                     # Environment validation, dates, schemas, utilities
│   ├── providers/               # ThemeProvider, QueryProvider, AppProviders
│   └── types/                   # Shared TypeScript domain types
├── supabase/
│   ├── migrations/              # SQL migrations (Milestone 02+)
│   ├── functions/               # Edge functions (planned)
│   └── tests/                   # pgTAP / RLS tests (planned)
├── .env.example                 # Environment variable placeholders
├── components.json              # shadcn/ui configuration
└── next.config.ts               # Next.js 16 configuration
```

---

## Environment Variables

See [`.env.example`](.env.example) for the complete list of placeholders.

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Client & Server | Canonical application URL (defaults to `http://localhost:3000`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server | Supabase project URL (Milestone 02+) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Client & Server | Supabase publishable key (Milestone 02+) |
| `SUPABASE_SECRET_KEY` | Server only | Privileged server key for admin/invite workflows (never expose to client) |
| `SUPABASE_JWKS_URL` | Server only | Supabase Auth JWKS endpoint for JWT verification |

Never commit `.env.local` or real credentials to version control.

---

## Supabase Setup Preparation

Supabase is intentionally **not connected** in Milestone 01. When moving to Milestone 02:

1. Create a new Supabase project in the Supabase Dashboard.
2. Copy the Project URL, Anon Key, and Service Role Key into `.env.local`.
3. Install `@supabase/supabase-js` and `@supabase/ssr`.
4. Place schema and Row Level Security (RLS) migrations inside `supabase/migrations/`.
5. Configure invite-only authentication (disabling public sign-ups in Supabase Auth settings).

---

## Build and Verification Commands

```bash
npm run typecheck
npm run lint
npm run build
```

All three commands must pass cleanly before merging or deploying.

---

## Future Development Milestones

- **Milestone 02 — Supabase Foundation & Invite-Only Authentication:** Database schema, workspace model, RLS policies, Supabase Auth sign-in, invitation flow, and account setup.
- **Milestone 03 — Goals & Daily Commitments:** Full CRUD for personal and shared goals, daily check-ins, and visibility controls.
- **Milestone 04 — Calendar & Scheduled Activities:** Shared scheduling, recurring rhythms, and activity reminders.
- **Milestone 05 — Growth Modules:** Books & reading notes, Master's degree milestones, spiritual reflections, and conversation prompts.
- **Milestone 06 — Reviews & Reports:** Weekly and monthly reflections, progress insights, and trend visualizations.
- **Milestone 07 — Privacy, Notifications & PWA:** Private note encryption, gentle notifications, and Serwist offline/installable PWA support.
