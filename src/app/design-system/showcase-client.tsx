"use client";

import * as React from "react";
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  Compass,
  FileText,
  Mail,
  Plus,
  Sparkles,
  SunMedium,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  COLOR_TOKENS,
  RADIUS_SCALE,
  SPACING_SCALE,
  TYPE_SCALE,
} from "@/lib/design-tokens";
import {
  ActivityCompletionIndicator,
  AppButton,
  Avatar,
  AvatarGroup,
  BottomSheet,
  CircularProgress,
  CommitmentRow,
  ConfirmationDialog,
  DatePicker,
  EmptyState,
  ErrorState,
  GoalCard,
  HealthChip,
  IconButton,
  InputField,
  LoadingState,
  MilestoneProgress,
  Modal,
  NavigationItem,
  NotificationItem,
  OfflineState,
  PageHeader,
  ProgressIndicator,
  ReviewSection,
  SectionHeader,
  SelectField,
  StatusBadge,
  TextAreaField,
  VisibilityControl,
  WeekStrip,
} from "@/components";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/forms/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/forms/radio-group";
import { Switch } from "@/components/forms/switch";
import { SearchInput } from "@/components/forms/search-input";
import { FormField } from "@/components/forms/form-field";
import {
  AcademicProgrammeCard,
  ActivityCard,
  BookCard,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  InteractiveCard,
  ReflectionCard,
  ScriptureCard,
  SummaryCard,
} from "@/components/cards";
import { InlineMessage } from "@/components/feedback";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { ContextualNav } from "@/components/navigation/contextual-nav";
import { CheckInSheet, RevealCard } from "@/components/growth";
import {
  SHOWCASE_GOAL,
  SHOWCASE_WEEKLY_REVIEW,
  SHOWCASE_WEEK_STRIP,
} from "@/app/design-system/showcase-fixtures";
import type {
  CommitmentPreview,
  CommitmentStatus,
  NotificationPreview,
  VisibilityScope,
} from "@/types/domain";

const SHOWCASE_COMMITMENTS: CommitmentPreview[] = [
  {
    id: "sc-1",
    title: "Morning prayer and scripture reading",
    domain: "Spiritual",
    timeLabel: "06:45",
    status: "completed",
    visibility: "shared",
    ownerInitials: "AT",
    linkedGoalTitle: "Morning prayer rhythm",
  },
  {
    id: "sc-2",
    title: "Review Master's essay outline",
    domain: "Academic",
    timeLabel: "10:00",
    status: "partial",
    visibility: "shared",
    ownerInitials: "AD",
  },
  {
    id: "sc-3",
    title: "Read 20 pages before dinner",
    domain: "Reading",
    timeLabel: "18:30",
    status: "pending",
    visibility: "counts_only",
    ownerInitials: "TB",
  },
  {
    id: "sc-4",
    title: "Evening walk together",
    domain: "Relationship",
    timeLabel: "19:30",
    status: "rescheduled",
    visibility: "shared",
    ownerInitials: "AT",
  },
  {
    id: "sc-5",
    title: "Midday quiet reset",
    domain: "Habits",
    status: "skipped",
    visibility: "private",
    ownerInitials: "AD",
  },
  {
    id: "sc-6",
    title: "Journal entry before sleep",
    domain: "Habits",
    timeLabel: "21:30",
    status: "unlogged",
    visibility: "private",
    ownerInitials: "TB",
  },
];

const SHOWCASE_NOTIFICATIONS: NotificationPreview[] = [
  {
    id: "notif-1",
    title: "Ada shared a Sunday reflection",
    description:
      "Added a note on Chapter 4 of The Road to Character ahead of evening tea.",
    timestampLabel: "14 minutes ago",
    category: "reflection",
    unread: true,
    actor: { name: "Ada", initials: "AD", tone: "primary" },
    actionLabel: "Read note",
  },
  {
    id: "notif-2",
    title: "Weekly review is ready when you both are",
    description:
      "20 of 24 planned commitments logged across spiritual, academic, and reading goals.",
    timestampLabel: "Yesterday · 18:00",
    category: "review",
    unread: false,
  },
];

export function ShowcaseClient() {
  const [visibility, setVisibility] =
    React.useState<VisibilityScope>("counts_only");
  const [searchValue, setSearchValue] = React.useState("Character");
  const [dateValue, setDateValue] = React.useState("2026-12-30");
  const [categoryValue, setCategoryValue] = React.useState("Academic");
  const [checked, setChecked] = React.useState(true);
  const [switchOn, setSwitchOn] = React.useState(true);
  const [radioValue, setRadioValue] = React.useState("weekly");
  const [selectedDayIdx, setSelectedDayIdx] = React.useState(2);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [bottomSheetOpen, setBottomSheetOpen] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [destructiveOpen, setDestructiveOpen] = React.useState(false);
  const [checkInOpen, setCheckInOpen] = React.useState(false);

  const [commitments, setCommitments] =
    React.useState<CommitmentPreview[]>(SHOWCASE_COMMITMENTS);
  const [notifications, setNotifications] = React.useState<
    NotificationPreview[]
  >(SHOWCASE_NOTIFICATIONS);

  function handleCommitmentStatus(id: string, status: CommitmentStatus) {
    setCommitments((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  }

  function handleMarkNotificationRead(id: string) {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item)),
    );
    toast.success("Marked as read");
  }

  function handleDismissNotification(id: string) {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
    toast.info("Notification dismissed");
  }

  return (
    <div className="space-y-12">
      {/* 1. Colour Palette */}
      <section className="space-y-4">
        <SectionHeader
          title="Colour system"
          description="Official light and dark semantic tokens. Toggle the theme icon in the header to verify both modes."
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COLOR_TOKENS.map((token) => (
            <div
              key={token.cssVar}
              className="flex items-start gap-3 rounded-lg border border-border bg-surface p-3.5"
            >
              <span
                aria-hidden="true"
                className="mt-0.5 size-10 shrink-0 rounded-md border border-border"
                style={{ backgroundColor: `var(${token.cssVar})` }}
              />
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-medium text-text-primary">
                  {token.name}
                </p>
                <p className="font-mono text-[11px] text-text-muted">
                  {token.light} / {token.dark}
                </p>
                <p className="type-caption text-text-secondary">
                  {token.usage}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Separator />

      {/* 2. Typography Scale */}
      <section className="space-y-4">
        <SectionHeader
          title="Typography scale"
          description="Newsreader for headings and reflective prose; Figtree for interface copy and controls."
        />
        <Card>
          <CardContent className="divide-y divide-border p-0">
            {TYPE_SCALE.map((item) => (
              <div
                key={item.token}
                className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <p className={item.className}>
                  {item.token} — Growing together, building intentionally
                </p>
                <span className="type-caption shrink-0 text-text-muted">
                  {item.font} · {item.size} · {item.use}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Separator />

      {/* 3. Spacing & Radius */}
      <section className="space-y-4">
        <SectionHeader
          title="Spacing & radius"
          description="4px base spacing rhythm and restrained shape hierarchy."
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Spacing scale (4px base)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {SPACING_SCALE.map((px) => (
                <div key={px} className="flex items-center gap-3 text-xs">
                  <span className="w-10 tabular-nums text-text-secondary">
                    {px}px
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2.5 rounded-full bg-primary/70"
                    style={{ width: `${px * 3}px`, maxWidth: "100%" }}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Radius scale</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              {RADIUS_SCALE.map((r) => (
                <div
                  key={r.name}
                  className="flex items-center gap-3 border border-border bg-background p-3"
                  style={{ borderRadius: r.value }}
                >
                  <div>
                    <p className="text-xs font-medium text-text-primary">
                      {r.name}
                    </p>
                    <p className="text-[11px] text-text-muted">{r.value}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      <Separator />

      {/* 4. AppButton, IconButton, Avatar & AvatarGroup */}
      <section className="space-y-4">
        <SectionHeader
          title="Actions & avatars"
          description="AppButton, IconButton, Avatar, and AvatarGroup with accessible labels, 44px touch targets, loading, and disabled states."
        />
        <Card>
          <CardContent className="space-y-5 p-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <AppButton leftIcon={<Plus />}>Primary action</AppButton>
              <AppButton variant="secondary">Secondary</AppButton>
              <AppButton
                variant="outline"
                rightIcon={<ArrowRight />}
              >
                Outline
              </AppButton>
              <AppButton variant="ghost">Ghost</AppButton>
              <AppButton variant="accent">Accent</AppButton>
              <AppButton variant="destructive">Destructive</AppButton>
              <AppButton variant="link">Link action</AppButton>
              <IconButton label="Add notebook entry" variant="outline" showTooltip>
                <Plus className="size-4" />
              </IconButton>
              <IconButton
                label="Notifications"
                variant="ghost"
                hasIndicator
                showTooltip
              >
                <Bell className="size-4" />
              </IconButton>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <AppButton size="sm">Small</AppButton>
              <AppButton size="md">Medium (default)</AppButton>
              <AppButton size="lg">Large</AppButton>
              <AppButton loading loadingText="Saving…">
                Save entry
              </AppButton>
              <AppButton disabled>Disabled</AppButton>
              <IconButton label="Saving icon action" variant="outline" loading>
                <Plus className="size-4" />
              </IconButton>
            </div>

            <Separator />

            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2.5">
                <Avatar name="Ada Okafor" size="sm" tone="primary" />
                <Avatar name="Tobi Bello" size="md" tone="accent" />
                <Avatar name="Shared Workspace" initials="AT" size="lg" />
                <Avatar loading size="md" />
              </div>

              <AvatarGroup
                showNames
                label="Shared workspace partners: Ada and Tobi"
                items={[
                  { id: "p1", name: "Ada", initials: "AD", tone: "primary" },
                  { id: "p2", name: "Tobi", initials: "TB", tone: "accent" },
                ]}
              />

              <AvatarGroup
                max={2}
                items={[
                  { id: "m1", name: "Ada", initials: "AD" },
                  { id: "m2", name: "Tobi", initials: "TB" },
                  { id: "m3", name: "Mentor", initials: "MN" },
                ]}
              />
            </div>
          </CardContent>
        </Card>
      </section>

      <Separator />

      {/* 5. Form Fields: InputField, TextAreaField, SelectField & DatePicker */}
      <section className="space-y-4">
        <SectionHeader
          title="Form controls"
          description="InputField, TextAreaField, SelectField, and keyboard-navigable DatePicker — 16px minimum input font size to prevent mobile browser zoom."
        />
        <Card>
          <CardContent className="grid gap-5 p-5 sm:grid-cols-2">
            <InputField
              label="Goal title"
              defaultValue="Complete Master's applications calmly"
              helpText="Keep it concrete and meaningful to you."
              maxLength={80}
              showCount
            />

            <InputField
              label="Required field (error state)"
              defaultValue="not-an-email"
              startIcon={<Mail />}
              error="Please enter a valid email address before continuing."
            />

            <InputField
              label="Read-only field"
              value="Ada & Tobi"
              readOnly
            />

            <InputField
              label="Async checking / disabled states"
              defaultValue="Checking invitation…"
              loading
              disabled
            />

            <SelectField
              label="Goal domain"
              value={categoryValue}
              onValueChange={setCategoryValue}
              helpText="Organizes your goal in the shared notebook."
              options={[
                { value: "Spiritual", label: "Spiritual" },
                { value: "Academic", label: "Academic" },
                { value: "Reading", label: "Reading" },
                { value: "Relationship", label: "Relationship" },
                { value: "Habits", label: "Habits" },
                { value: "Career", label: "Career" },
              ]}
            />

            <DatePicker
              label="Target milestone date"
              value={dateValue}
              onValueChange={setDateValue}
              clearable
              helpText="Use arrow keys inside the calendar grid to navigate days."
            />

            <FormField id="demo-search" label="Search input">
              <SearchInput
                id="demo-search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onClear={() => setSearchValue("")}
                placeholder="Search books or notes…"
              />
            </FormField>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Checkbox
                  id="demo-checkbox"
                  checked={checked}
                  onCheckedChange={(v) => setChecked(v === true)}
                />
                <Label htmlFor="demo-checkbox">
                  Include in Sunday weekly review
                </Label>
              </div>

              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="demo-switch">Gentle evening reminder</Label>
                <Switch
                  id="demo-switch"
                  checked={switchOn}
                  onCheckedChange={setSwitchOn}
                />
              </div>

              <RadioGroup value={radioValue} onValueChange={setRadioValue}>
                <div className="flex items-center gap-2.5">
                  <RadioGroupItem id="r-weekly" value="weekly" />
                  <Label htmlFor="r-weekly">Weekly cadence</Label>
                </div>
                <div className="flex items-center gap-2.5">
                  <RadioGroupItem id="r-monthly" value="monthly" />
                  <Label htmlFor="r-monthly">Monthly cadence</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="sm:col-span-2">
              <TextAreaField
                label="Reflective note"
                optional
                editorial
                autoResize
                maxLength={500}
                showCount
                helpText="Supports calm multi-line Newsreader writing with automatic height expansion."
                placeholder="Write a brief thought..."
              />
            </div>
          </CardContent>
        </Card>
      </section>

      <Separator />

      {/* 6. Headers: PageHeader & SectionHeader */}
      <section className="space-y-4">
        <SectionHeader
          title="Page & section headers"
          description="PageHeader and SectionHeader establish clear editorial hierarchy with optional breadcrumbs, privacy metadata, and responsive actions."
        />
        <Card>
          <CardContent className="space-y-6 p-5">
            <PageHeader
              eyebrow="Shared Goal"
              title="Read and discuss six books together"
              description="Alternating biography, theology, and history selections with an unhurried Sunday conversation."
              meta={<VisibilityControl value="shared" readOnly />}
              actions={
                <AppButton variant="outline" size="sm">
                  Edit goal
                </AppButton>
              }
            />
            <SectionHeader
              eyebrow="Chapter Notes"
              title="Recent reading reflections"
              badge={<Badge variant="outline">3 entries</Badge>}
              description="Shared highlights from Chapters 1 through 4."
              action={
                <AppButton variant="ghost" size="sm">
                  Add note
                </AppButton>
              }
            />
          </CardContent>
        </Card>
      </section>

      <Separator />

      {/* 7. Badges, Status & Visibility */}
      <section className="space-y-4">
        <SectionHeader
          title="Status indicators & visibility"
          description="StatusBadge, HealthChip, and keyboard-navigable three-tier VisibilityControl — always text plus icon, never colour alone."
        />
        <Card>
          <CardContent className="space-y-5 p-5">
            <div className="flex flex-wrap gap-2">
              <StatusBadge status="not_started" />
              <StatusBadge status="in_progress" />
              <StatusBadge status="paused" />
              <StatusBadge status="completed" />
              <StatusBadge status="cancelled" />
              <StatusBadge status="on_track" />
              <StatusBadge status="at_risk" />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <HealthChip health="on_track" />
              <HealthChip health="at_risk" />
              <VisibilityControl value="private" readOnly />
              <VisibilityControl value="counts_only" readOnly />
              <VisibilityControl value="shared" readOnly />
              <Badge variant="primary">Primary</Badge>
              <Badge variant="accent">Accent</Badge>
            </div>

            <Separator />

            <VisibilityControl
              showLabel
              label="Entry visibility (use Left/Right arrow keys)"
              value={visibility}
              onChange={setVisibility}
            />
          </CardContent>
        </Card>
      </section>

      <Separator />

      {/* 8. Progress Indicators */}
      <section className="space-y-4">
        <SectionHeader
          title="Progress indicators"
          description="ProgressIndicator (linear, circular, milestone, and calm activity completion) — used only where progress is genuinely measurable."
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardContent className="space-y-5 p-5">
              <ProgressIndicator
                value={68}
                label="Master's application checklist"
              />
              <ActivityCompletionIndicator completed={3} total={5} />
              <div className="flex items-center gap-4">
                <CircularProgress value={68} label="68% complete" />
                <CircularProgress
                  value={100}
                  tone="done"
                  label="100% complete"
                />
                <CircularProgress
                  value={45}
                  tone="accent"
                  label="45% complete"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <MilestoneProgress
                milestones={[
                  {
                    id: "m1",
                    label: "Request official transcripts",
                    completed: true,
                  },
                  {
                    id: "m2",
                    label: "Draft Statement of Purpose",
                    completed: true,
                  },
                  {
                    id: "m3",
                    label: "Confirm two academic references",
                    completed: false,
                  },
                  {
                    id: "m4",
                    label: "Submit final application",
                    completed: false,
                  },
                ]}
              />
            </CardContent>
          </Card>
        </div>
      </section>

      <Separator />

      {/* 9. NavigationItem, NotificationItem, Modal, BottomSheet & ConfirmationDialog */}
      <section className="space-y-4">
        <SectionHeader
          title="Navigation, notifications & overlays"
          description="NavigationItem, NotificationItem, Modal, BottomSheet, ConfirmationDialog, Breadcrumbs, and ContextualNav."
        />
        <Card>
          <CardContent className="space-y-6 p-5">
            <div className="grid gap-2 sm:grid-cols-3">
              <NavigationItem
                label="Today"
                icon={SunMedium}
                active
                badge="4"
                onClick={() => toast.info("Today selected")}
              />
              <NavigationItem
                label="Reviews"
                icon={FileText}
                unreadDot
                onClick={() => toast.info("Reviews selected")}
              />
              <NavigationItem
                label="Locked module"
                icon={CalendarDays}
                disabled
              />
            </div>

            <Breadcrumbs
              items={[
                { label: "Today", href: "/dashboard" },
                { label: "Goals", href: "/goals" },
                { label: "Master's Applications" },
              ]}
            />

            <ContextualNav
              label="Goal detail sections"
              items={[
                { label: "Overview", href: "#overview", active: true },
                { label: "Milestones", href: "#milestones" },
                { label: "Reflections", href: "#reflections" },
              ]}
            />

            <div className="space-y-2.5">
              {notifications.map((notif) => (
                <NotificationItem
                  key={notif.id}
                  notification={notif}
                  onSelect={() => toast.info(`Opened: ${notif.title}`)}
                  onAction={() => toast.info(`Action: ${notif.actionLabel}`)}
                  onMarkRead={handleMarkNotificationRead}
                  onDismiss={handleDismissNotification}
                />
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <AppButton variant="outline" onClick={() => setModalOpen(true)}>
                Open Modal
              </AppButton>
              <AppButton
                variant="outline"
                onClick={() => setBottomSheetOpen(true)}
              >
                Open BottomSheet
              </AppButton>
              <AppButton variant="outline" onClick={() => setConfirmOpen(true)}>
                Open ConfirmationDialog
              </AppButton>
              <AppButton
                variant="destructive"
                leftIcon={<Trash2 />}
                onClick={() => setDestructiveOpen(true)}
              >
                Destructive confirm
              </AppButton>
              <AppButton onClick={() => setCheckInOpen(true)}>
                Open CheckInSheet
              </AppButton>
              <AppButton
                variant="secondary"
                onClick={() =>
                  toast.success("Reflection saved", {
                    description: "Shared quietly with your partner.",
                  })
                }
              >
                Trigger toast
              </AppButton>
            </div>
          </CardContent>
        </Card>

        <Modal
          open={modalOpen}
          onOpenChange={setModalOpen}
          title="Add milestone note"
          description="Capture a calm update on your Master's application progress."
          footer={
            <>
              <AppButton
                variant="outline"
                fullWidthOnMobile
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </AppButton>
              <AppButton
                fullWidthOnMobile
                onClick={() => {
                  setModalOpen(false);
                  toast.success("Milestone note saved (demo)");
                }}
              >
                Save note
              </AppButton>
            </>
          }
        >
          <div className="space-y-4">
            <InputField
              label="Milestone summary"
              defaultValue="Sent Statement of Purpose draft to academic referee"
            />
            <VisibilityControl
              showLabel
              value={visibility}
              onChange={setVisibility}
            />
          </div>
        </Modal>

        <BottomSheet
          open={bottomSheetOpen}
          onOpenChange={setBottomSheetOpen}
          title="Schedule shared book talk"
          description="Set aside unhurried time together without cluttering the rest of your evening."
          footer={
            <>
              <AppButton
                variant="outline"
                fullWidthOnMobile
                onClick={() => setBottomSheetOpen(false)}
              >
                Not now
              </AppButton>
              <AppButton
                fullWidthOnMobile
                onClick={() => {
                  setBottomSheetOpen(false);
                  toast.success("Scheduled for Sunday evening (demo)");
                }}
              >
                Add to calendar
              </AppButton>
            </>
          }
        >
          <div className="space-y-4">
            <DatePicker
              label="Conversation date"
              value={dateValue}
              onValueChange={setDateValue}
            />
            <TextAreaField
              label="Opening question"
              optional
              editorial
              defaultValue="Which chapter example stayed with you most this week?"
            />
          </div>
        </BottomSheet>

        <ConfirmationDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Share this reflection?"
          description="Your partner will be able to read this note in your shared notebook."
          consequenceNote="You can switch visibility back to Private at any time."
          confirmLabel="Share reflection"
          onConfirm={() => {
            setConfirmOpen(false);
            toast.success("Confirmed (demo)");
          }}
        />
        <ConfirmationDialog
          open={destructiveOpen}
          onOpenChange={setDestructiveOpen}
          title="Delete this draft?"
          description="This permanently removes the draft note. You cannot undo this action."
          consequenceNote="Deleted private drafts cannot be recovered."
          confirmLabel="Delete draft"
          destructive
          onConfirm={() => {
            setDestructiveOpen(false);
            toast.info("Deleted (demo)");
          }}
        />
        <CheckInSheet open={checkInOpen} onOpenChange={setCheckInOpen} />
      </section>

      <Separator />

      {/* 10. Cards (All 9 types) */}
      <section className="space-y-4">
        <SectionHeader
          title="Card system (9 types)"
          description="Consistent padding, borders over shadows, and restrained hover states without card nesting."
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Standard card</CardTitle>
              <CardDescription>
                Groups related notebook information with a clean 1px hairline
                border and zero shadow.
              </CardDescription>
            </CardHeader>
          </Card>

          <InteractiveCard
            onClick={() => toast.info("Interactive card clicked")}
            icon={<Compass className="size-4" />}
            title="Interactive card"
            description="Communicates clickability with a subtle border shift and chevron."
          />

          <SummaryCard
            label="Shared reflections"
            value="12"
            context="Written across the past four weeks"
            icon={<Sparkles className="size-4" />}
          />

          <ActivityCard
            title="Sunday tea & chapter discussion"
            domain="Reading"
            dateLabel="Sun, Jan 3"
            timeLabel="17:00"
            linkedGoal="Read and discuss six books together"
            status="planned"
            visibility="shared"
          />

          <ReflectionCard
            prompt="What stood out this week?"
            excerpt="Protecting thirty unhurried minutes after dinner gave us space to talk without watching the clock."
            authorLabel="Ada"
            dateLabel="Dec 29"
            visibility="shared"
          />

          <ScriptureCard
            reference="Psalm 90:12"
            translation="NIV"
            passage="Teach us to number our days, that we may gain a heart of wisdom."
            note="Anchor verse for our end-of-year planning conversation."
          />

          <BookCard
            title="The Road to Character"
            author="David Brooks"
            status="in_progress"
            currentProgressLabel="Currently on Chapter 4 · Shared reading"
            discussionPrompt="How do resume virtues and eulogy virtues show up in our Master's plans?"
            visibility="shared"
          />

          <AcademicProgrammeCard
            programmeTitle="MSc Public Policy & Data"
            institution="Target cohort · Autumn 2027"
            deadlineLabel="Application deadline: Feb 15"
            nextDeliverable="Finalize Statement of Purpose and send to referee"
            status="in_progress"
            health="on_track"
          />
        </div>

        <GoalCard
          goal={SHOWCASE_GOAL}
          onSelect={() => toast.info("GoalCard selected")}
        />
      </section>

      <Separator />

      {/* 11. Our Growth-Specific Components */}
      <section className="space-y-4">
        <SectionHeader
          title="Our Growth-specific components"
          description="WeekStrip (interactive keyboard day selection), CommitmentRow (all 6 states), RevealCard, and ReviewSection."
        />

        <WeekStrip
          days={SHOWCASE_WEEK_STRIP}
          selectedIndex={selectedDayIdx}
          onSelectDay={(day, idx) => {
            setSelectedDayIdx(idx);
            toast.info(`Selected ${day.dayLabel} ${day.dateNumber}`);
          }}
        />

        <div className="space-y-2.5">
          {commitments.map((item) => (
            <CommitmentRow
              key={item.id}
              commitment={item}
              onStatusChange={handleCommitmentStatus}
            />
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <RevealCard
            prompt="What brought you peace this week?"
            partnerA={{ partnerName: "Ada", submitted: true }}
            partnerB={{ partnerName: "Tobi", submitted: false }}
          />
          <RevealCard
            prompt="What brought you peace this week?"
            partnerA={{
              partnerName: "Ada",
              submitted: true,
              answer:
                "Finishing our Sunday walk without rushing back to our laptops.",
            }}
            partnerB={{
              partnerName: "Tobi",
              submitted: true,
              answer:
                "Praying together on Tuesday morning before a busy workday.",
            }}
          />
        </div>

        <ReviewSection
          periodLabel="Week of Dec 28 – Jan 3"
          visibility="shared"
          status="completed"
          data={SHOWCASE_WEEKLY_REVIEW}
          onEditSection={(key) => toast.info(`Editing review section: ${key}`)}
        />
      </section>

      <Separator />

      {/* 12. Feedback, Empty, Loading, Error & Offline States */}
      <section className="space-y-4">
        <SectionHeader
          title="Feedback, empty, loading, error & offline states"
          description="EmptyState, LoadingState, ErrorState, OfflineState (banner & card), and InlineMessage."
        />
        <div className="space-y-3">
          <InlineMessage tone="success" title="Saved quietly">
            Your reflection is stored privately in your notebook.
          </InlineMessage>
          <InlineMessage tone="warning" title="Gentle reminder">
            Two commitments from yesterday are still unlogged. You can update
            them whenever you&apos;re ready.
          </InlineMessage>
          <InlineMessage tone="error" title="Could not save changes">
            Please check your internet connection and try again.
          </InlineMessage>
          <OfflineState
            forceVisible
            lastSyncedLabel="Last synced 12 minutes ago"
            onRetry={() => toast.info("Checking connection…")}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <EmptyState
            icon={<BookOpen />}
            title="No books added yet"
            description="Start a shared reading list to capture chapters and conversation questions together."
            actionLabel="Add first book"
            onAction={() => toast.info("Add first book clicked")}
          />
          <ErrorState onRetry={() => toast.info("Retry triggered (demo)")} />
        </div>

        <OfflineState
          variant="card"
          forceVisible
          lastSyncedLabel="Cached copy from today at 08:15"
          onRetry={() => toast.info("Connection check triggered")}
        />

        <LoadingState rows={2} label="Loading sample cards" />
      </section>
    </div>
  );
}
