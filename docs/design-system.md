# Our Growth — Design System

**Growing together, building intentionally.**

This document is the single source of truth for the visual language, tokens, component library, and interaction standards of **Our Growth**. All future modules and features must consume these tokens and components rather than introducing ad-hoc styles.

> **Live Showcase (Development Only):** Run `npm run dev` and open `http://localhost:3000/design-system` to inspect every token, component, state, and light/dark theme live. In production builds, `/design-system` returns `404`.

---

## 1. Design Philosophy

1. **Clarity over decoration:** Every border, label, icon, and surface must earn its place.
2. **Hierarchy over density:** Surface what matters immediately; avoid crowding screens with secondary metrics.
3. **Calm over gamification:** Never introduce streak flames, red missed-task states, personal vs. partner leaderboards, or overall relationship scores.
4. **Consistency over novelty:** A button, card, form field, or privacy selector behaves identically across every module.
5. **Warmth over corporate styling:** Warm paper surfaces and Newsreader editorial headings create a mature digital journal feel — personal without being childish or overly romantic.
6. **Progressive disclosure:** Keep primary views focused; place secondary actions and reflective flows inside sheets or detail views.

---

## 2. Colour System

All colours are defined as CSS custom properties in `src/styles/themes.css`, mapped to Tailwind v4 in `src/app/globals.css`, and mirrored in `src/lib/design-tokens.ts`. **Never hardcode hex values inside components.**

### Official Palette

| Token | CSS Variable | Light | Dark | Intended Use |
|---|---|---:|---:|---|
| Background | `--background` | `#FAF7F2` | `#15141C` | Page canvas |
| Surface | `--surface` | `#FFFFFF` | `#1F1D29` | Primary cards and inputs |
| Surface subtle | `--surface-subtle` | `#F3EFE8` | `#262432` | Muted fills, hover washes, tab tracks |
| Surface elevated | `--surface-elevated` | `#FFFFFF` | `#2B2838` | Dialogs, sheets, dropdowns, popovers |
| Border | `--border` | `#E7E1D8` | `#343142` | Default hairlines and card outlines |
| Border strong | `--border-strong` | `#D5CEC3` | `#484457` | Interactive hover borders |
| Text primary | `--text-primary` | `#221F2E` | `#F2EFF7` | Headings, body copy, active labels |
| Text secondary | `--text-secondary` | `#625D70` | `#B3AEC2` | Supporting copy, descriptions |
| Text muted | `--text-muted` | `#898393` | `#898397` | Timestamps, placeholders, tertiary metadata |
| Primary | `--primary` | `#3B3A7A` | `#B3B1F0` | Indigo brand actions & active nav |
| Primary hover | `--primary-hover` | `#302F68` | `#C4C2F5` | Primary hover state |
| Primary subtle | `--primary-subtle` | `#ECEBFA` | `#302E4C` | Active nav pills & soft indigo tags |
| Accent | `--accent` | `#A4512F` | `#E59B78` | Secondary terracotta highlights |
| Accent subtle | `--accent-subtle` | `#F5EAE4` | `#3A2928` | Domain tags & warm editorial callouts |
| Success | `--success` | `#2F6B4F` | `#7FC8A2` | Completed commitments & on-track state |
| Success subtle | `--success-subtle` | `#E8F2EB` | `#20372D` | Positive status backgrounds |
| Warning | `--warning` | `#855700` | `#E0B45C` | Gentle attention / at-risk state |
| Warning subtle | `--warning-subtle` | `#F7F0DF` | `#3A3020` | Calm attention backgrounds |
| Danger | `--danger` | `#A23F3F` | `#E58A8A` | Destructive actions & form errors **only** |
| Danger subtle | `--danger-subtle` | `#F8EAEA` | `#3B252B` | Error banners & destructive callouts |
| Focus ring | `--focus-ring` | `#7774B9` | `#B3B1F0` | Keyboard focus-visible outline |

### Colour Rules

- **Indigo** is the primary brand colour; **Terracotta** is a secondary accent, never a competing primary.
- **Red (`--danger`)** is strictly reserved for destructive actions and validation/system errors — never for missed, skipped, or unlogged activities.
- **Never communicate meaning through colour alone:** always pair status colours with clear text and an icon.

---

## 3. Typography

Fonts are loaded via `next/font/google` in `src/app/layout.tsx` and styled via utility classes in `src/styles/typography.css`:

- **Newsreader:** Headings, page titles, editorial sections, quotations, and reflective writing.
- **Figtree:** Navigation, body text, buttons, forms, metadata, and interface controls.

| Token | Utility Class | Size | Font | Intended Use |
|---|---|---:|---|---|
| Display | `.type-display` | `36px` | Newsreader | Rare introductory moments |
| H1 | `.type-h1` | `31px` | Newsreader | Main page heading |
| H2 | `.type-h2` | `25px` | Newsreader | Major section headings |
| H3 | `.type-h3` | `20px` | Newsreader | Card & subsection headings |
| Body large | `.type-body-lg` | `16px` | Figtree | Important supporting copy & inputs |
| Body | `.type-body` | `14px` | Figtree | Standard interface text |
| Caption | `.type-caption` | `13px` | Figtree | Secondary metadata |
| Editorial | `.type-editorial` | `17px` | Newsreader | Quotations, scripture, reflections |

**Mobile Input Rule:** All `<Input>`, `<Textarea>`, `<SearchInput>`, and `<DatePicker>` fields use a minimum `16px` (`text-base`) font size to prevent iOS/mobile browser auto-zoom on focus.

---

## 4. Spacing, Layout & Breakpoints

- **Base spacing scale (`4px`):** `4, 8, 12, 16, 20, 24, 32, 40, 48, 64` (`src/styles/tokens.css`).
- **Screen gutters:** `16px` mobile (`px-4`), `24px` tablet (`sm:px-6`), `32px` desktop (`lg:px-8`).
- **Section spacing:** `24px` (`space-y-6`) standard, `32px` (`space-y-8`) major sections.
- **Reading column:** `max-w-[720px]` (`45rem`) for ordinary reading and form layouts.
- **Touch targets:** Minimum `44px × 44px` (`min-h-11`, `size-11`) for interactive buttons, checkboxes, nav items, and sheet controls.
- **Target viewports tested/supported:** `360px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1440px`.

---

## 5. Radius & Elevation

| Element | Radius | Token |
|---|---:|---|
| Small controls (checkboxes, chips) | `6px` | `--radius-control` |
| Inputs & buttons | `8px` | `--radius-input` |
| Standard cards | `12px` | `--radius-card` |
| Large panels & dialogs | `16px` | `--radius-panel` |
| Bottom sheets | `20px` | `--radius-sheet` |
| Pills & badges | Full (`9999px`) | `--radius-pill` |

**Elevation rule:** Prefer `1px` hairline borders (`border-border`) over shadows. Standard cards have zero shadow. Popovers/dropdowns use `--shadow-popover`; dialogs and bottom sheets use `--shadow-dialog` on `--surface-elevated`.

---

## 6. Component Library Index

All 27 foundational reusable components are exported from `src/components/index.ts`:

| Category | Location | Components |
|---|---|---|
| Actions & Avatars | `src/components/ui/` | `AppButton` (`leftIcon`, `rightIcon`, `loading`, `loadingText`, `fullWidthOnMobile`), `IconButton` (required `label`, `active`, `hasIndicator`, `showTooltip`), `Avatar` (automatic initials, `tone`, `loading`, `disabled`), `AvatarGroup` (`max` overflow, `showNames`, `loading`), `Button`, `Badge`, `Skeleton`, `Separator`, `Toaster` |
| Forms | `src/components/forms/` | `InputField`, `TextAreaField` (`editorial`, `autoResize`, `showCount`), `SelectField` (`options`, `groups`, `loading`), `DatePicker` (keyboard-navigable calendar popover, `min`/`max`, `clearable`), `Checkbox`, `RadioGroup`, `Switch`, `SearchInput`, `FormField` |
| Overlays & Feedback | `src/components/ui/` & `src/components/feedback/` | `Modal` (dismiss-lock while `loading`), `BottomSheet` (`20px` top radius, safe-area bottom inset), `ConfirmationDialog` (async `onConfirm`, `consequenceNote`, `destructive`), `EmptyState`, `LoadingState` (`cards`, `list`, `inline`, `page`), `ErrorState`, `OfflineState` (`banner` & `card`), `InlineMessage` |
| Headers, Status & Privacy | `src/components/shared/` | `PageHeader`, `SectionHeader`, `StatusBadge`, `VisibilityControl` (roving-tabindex arrow-key radio group across `Private`, `Counts only`, `Shared`), `HealthChip`, `ProgressIndicator` / `CircularProgress` / `MilestoneProgress` / `ActivityCompletionIndicator`, `NotificationItem` |
| Navigation & Shell | `src/components/navigation/` & `src/components/layout/` | `NavigationItem` (`rail`, `bottom`, `pill`, `list`), `Breadcrumbs`, `ContextualNav`, `DesktopRail`, `MobileTopBar`, `MobileBottomNav`, `QuickAddSheet`, `AppShell` |
| Domain & Cards | `src/components/growth/`, `src/components/shared/` & `src/components/cards/` | `CommitmentRow` (6 states + tri-state checkbox + `loading`/`disabled`), `GoalCard` (interactive link/select + `loading`/`disabled`), `WeekStrip` (interactive keyboard day selector + `loading`/`disabled`), `ReviewSection` (4-part editorial structure + section edit actions), `CheckInSheet`, `RevealCard`, `Card`, `InteractiveCard`, `ActivityCard`, `SummaryCard`, `ReflectionCard`, `ScriptureCard`, `BookCard`, `AcademicProgrammeCard` |

---

## 7. Interaction States & Motion

- **Focus-visible:** `2px solid var(--focus-ring)` with `2px` offset across all interactive elements.
- **Motion:** Restrained `150ms`–`220ms` transitions. Global `@media (prefers-reduced-motion: reduce)` disables animations and transitions automatically.
- **Disabled / Loading / Read-only:** Disabled controls reduce opacity cleanly and block pointer events; `Button` supports `loading` with spinner + `aria-busy`; inputs distinguish `readOnly` (`bg-surface-subtle`) from `disabled`.

---

## 8. Accessibility Standards (WCAG 2.2 AA)

- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`, `<section>`, `<footer>`).
- Keyboard-navigable Radix primitives for Dialog, Sheet, Select, DropdownMenu, Tabs, Checkbox, RadioGroup, and Switch.
- Screen-reader-friendly validation errors (`role="alert"`, `aria-invalid`, `aria-describedby`).
- Every icon-only button requires an explicit `label` / `aria-label`.
- All text/background and semantic token pairs meet or exceed WCAG 2.2 AA contrast in both Light and Dark themes.

---

## 9. Usage Guidelines (Do / Don't)

### Do
- **Do** use `VisibilityControl` with all three levels (`Private`, `Counts only`, `Shared`) so partners always know what is visible.
- **Do** omit `progress` on `GoalCard` when a goal is qualitative (such as a spiritual or relationship practice).
- **Do** pair `StatusBadge` and `HealthChip` icons with clear labels.
- **Do** place reflective multi-step flows inside `CheckInSheet` with optional skipping and draft autosave cues.

### Don't
- **Don't** nest cards inside cards or wrap every section in a tinted box.
- **Don't** use `--danger` / red for unlogged, skipped, or rescheduled commitments.
- **Don't** place multiple primary (`variant="default"`) buttons side by side in the same action bar.
- **Don't** add streak flames, leaderboards, or personal vs. partner comparison charts.
