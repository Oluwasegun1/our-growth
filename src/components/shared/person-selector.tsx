"use client";

import * as React from "react";
import { Check, UserPlus } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { AvatarGroup } from "@/components/ui/avatar-group";
import { Skeleton } from "@/components/ui/skeleton";
import { useMemberOptions } from "@/features/quick-actions/hooks/use-lookups";
import type { MemberOption } from "@/features/quick-actions/actions/lookups";
import { InvitePartnerModal } from "@/features/people/components/InvitePartnerModal";
import { cn } from "@/lib/utils";

export type OwnershipScopeValue = "personal" | "shared";

export interface ResponsibilityAssignment {
  mode: "user" | "shared";
  userId: string | null;
}

interface BasePersonSelectorProps {
  /** Optional explicit member list; when omitted, automatically loads active workspace members. */
  members?: readonly MemberOption[];
  label?: string;
  helpText?: string;
  error?: string;
  disabled?: boolean;
  /** Compact inline layout (useful inside milestone rows). */
  compact?: boolean;
  /** Allow opening the partner invitation modal inline when no partner has joined yet. */
  allowInlineInvite?: boolean;
  className?: string;
}

export interface OwnershipPersonSelectorProps extends BasePersonSelectorProps {
  mode?: "ownership";
  value: OwnershipScopeValue;
  onChange: (
    next: OwnershipScopeValue,
    partnerParticipantIds: string[],
  ) => void;
}

export interface ResponsibilityPersonSelectorProps
  extends BasePersonSelectorProps {
  mode: "responsibility";
  value: ResponsibilityAssignment;
  onChange: (next: ResponsibilityAssignment) => void;
}

export type PersonSelectorProps =
  | OwnershipPersonSelectorProps
  | ResponsibilityPersonSelectorProps;

interface SelectorCardOption {
  key: string;
  title: string;
  relationship: string;
  selected: boolean;
  disabled?: boolean;
  visual: React.ReactNode;
  onSelect: () => void;
}

export function PersonSelector(props: PersonSelectorProps) {
  const {
    members: explicitMembers,
    label,
    helpText,
    error,
    disabled = false,
    compact = false,
    allowInlineInvite = true,
    className,
  } = props;

  const query = useMemberOptions();
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const optionRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const groupId = React.useId();

  const resolvedMembers = explicitMembers ?? query.data ?? [];
  const isLoading = !explicitMembers && query.isLoading;

  const selfMember = resolvedMembers.find((m) => m.isSelf) ?? {
    id: "self",
    name: "Myself",
    initials: "ME",
    avatarUrl: null,
    isSelf: true,
  };
  const partners = resolvedMembers.filter((m) => !m.isSelf);
  const primaryPartner = partners[0] ?? null;

  if (isLoading) {
    return (
      <div className={cn("space-y-2", className)}>
        <Skeleton className="h-4 w-32" />
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Skeleton className="h-16 rounded-lg" />
          <Skeleton className="h-16 rounded-lg" />
        </div>
      </div>
    );
  }

  let options: SelectorCardOption[] = [];

  if (props.mode === "responsibility") {
    const current = props.value;
    const selfSelected =
      current.mode === "user" &&
      (current.userId === selfMember.id || current.userId === null);

    options = [
      {
        key: "self",
        title: compact ? selfMember.name : `Myself (${selfMember.name})`,
        relationship: "My responsibility",
        selected: selfSelected,
        visual: (
          <Avatar
            name={selfMember.name}
            initials={selfMember.initials}
            src={selfMember.avatarUrl}
            size={compact ? "xs" : "sm"}
            tone="primary"
          />
        ),
        onSelect: () =>
          props.onChange({
            mode: "user",
            userId: selfMember.id === "self" ? null : selfMember.id,
          }),
      },
      ...(primaryPartner
        ? [
            {
              key: `partner-${primaryPartner.id}`,
              title: primaryPartner.name,
              relationship: `${primaryPartner.name}'s responsibility`,
              selected:
                current.mode === "user" && current.userId === primaryPartner.id,
              visual: (
                <Avatar
                  name={primaryPartner.name}
                  initials={primaryPartner.initials}
                  src={primaryPartner.avatarUrl}
                  size={compact ? "xs" : "sm"}
                  tone="accent"
                />
              ),
              onSelect: () =>
                props.onChange({ mode: "user", userId: primaryPartner.id }),
            },
          ]
        : []),
      {
        key: "shared",
        title: primaryPartner
          ? compact
            ? "Both"
            : `Both (${selfMember.name} & ${primaryPartner.name})`
          : "Both of us",
        relationship: "Shared responsibility",
        selected: current.mode === "shared",
        visual: primaryPartner ? (
          <AvatarGroup
            size="xs"
            items={[
              {
                id: selfMember.id,
                name: selfMember.name,
                initials: selfMember.initials,
                src: selfMember.avatarUrl,
                tone: "primary",
              },
              {
                id: primaryPartner.id,
                name: primaryPartner.name,
                initials: primaryPartner.initials,
                src: primaryPartner.avatarUrl,
                tone: "accent",
              },
            ]}
          />
        ) : (
          <Avatar
            name={selfMember.name}
            initials={selfMember.initials}
            size={compact ? "xs" : "sm"}
            tone="primary"
          />
        ),
        onSelect: () => props.onChange({ mode: "shared", userId: null }),
      },
    ];
  } else {
    const partnerIds = partners.map((p) => p.id);
    options = [
      {
        key: "personal",
        title: "Just me",
        relationship: `${selfMember.name} · Personal`,
        selected: props.value === "personal",
        visual: (
          <Avatar
            name={selfMember.name}
            initials={selfMember.initials}
            src={selfMember.avatarUrl}
            size="sm"
            tone="primary"
          />
        ),
        onSelect: () => props.onChange("personal", []),
      },
      {
        key: "shared",
        title: primaryPartner
          ? `Me and ${primaryPartner.name}`
          : "Shared in our workspace",
        relationship: primaryPartner
          ? "Both partners can view & collaborate"
          : "Visible together once your partner joins",
        selected: props.value === "shared",
        visual: primaryPartner ? (
          <AvatarGroup
            size="xs"
            items={[
              {
                id: selfMember.id,
                name: selfMember.name,
                initials: selfMember.initials,
                src: selfMember.avatarUrl,
                tone: "primary",
              },
              {
                id: primaryPartner.id,
                name: primaryPartner.name,
                initials: primaryPartner.initials,
                src: primaryPartner.avatarUrl,
                tone: "accent",
              },
            ]}
          />
        ) : (
          <Avatar
            name="Shared workspace"
            initials="US"
            size="sm"
            tone="accent"
          />
        ),
        onSelect: () => props.onChange("shared", partnerIds),
      },
    ];
  }

  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.selected),
  );

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (disabled || options.length === 0) return;
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      nextIndex = (selectedIndex + 1) % options.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      nextIndex = (selectedIndex - 1 + options.length) % options.length;
    }
    if (nextIndex !== null) {
      const target = options[nextIndex];
      if (!target.disabled) {
        target.onSelect();
        optionRefs.current[nextIndex]?.focus();
      }
    }
  }

  const resolvedLabel =
    label ??
    (props.mode === "responsibility"
      ? "Who is responsible?"
      : "Who is this for?");

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          id={groupId}
          className={cn(
            "font-medium text-text-primary",
            compact ? "text-xs" : "text-sm",
          )}
        >
          {resolvedLabel}
        </span>

        {!primaryPartner && allowInlineInvite && !compact ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => setInviteOpen(true)}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-primary transition-colors duration-[150ms] hover:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 cursor-pointer"
          >
            <UserPlus className="size-3.5" aria-hidden="true" />
            <span>Invite partner</span>
          </button>
        ) : null}
      </div>

      <div
        role="radiogroup"
        aria-labelledby={groupId}
        aria-disabled={disabled || undefined}
        onKeyDown={handleKeyDown}
        className={cn(
          "grid gap-2.5",
          compact
            ? "grid-cols-1 sm:grid-cols-3"
            : options.length === 3
              ? "grid-cols-1 sm:grid-cols-3"
              : "grid-cols-1 sm:grid-cols-2",
        )}
      >
        {options.map((option, idx) => {
          const isOptDisabled = Boolean(disabled || option.disabled);
          return (
            <button
              key={option.key}
              ref={(el) => {
                optionRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              tabIndex={idx === selectedIndex ? 0 : -1}
              disabled={isOptDisabled}
              aria-checked={option.selected}
              onClick={option.onSelect}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-lg border text-left transition-colors duration-[160ms] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
                compact ? "px-3 py-2" : "px-3.5 py-3",
                option.selected
                  ? "border-primary bg-primary-subtle/50 text-text-primary"
                  : "border-border bg-surface text-text-primary hover:border-border-strong hover:bg-surface-subtle/60",
              )}
            >
              <span className="shrink-0">{option.visual}</span>
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block truncate font-medium text-text-primary",
                    compact ? "text-xs" : "text-sm",
                  )}
                >
                  {option.title}
                </span>
                {!compact ? (
                  <span className="block truncate text-xs text-text-secondary">
                    {option.relationship}
                  </span>
                ) : null}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-[150ms]",
                  option.selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border-strong bg-surface text-transparent",
                )}
              >
                <Check className="size-3 stroke-[2.5]" />
              </span>
            </button>
          );
        })}
      </div>

      {error ? (
        <p role="alert" className="type-caption text-danger">
          {error}
        </p>
      ) : helpText ? (
        <p className="type-caption text-text-secondary">{helpText}</p>
      ) : null}

      {allowInlineInvite ? (
        <InvitePartnerModal
          open={inviteOpen}
          onOpenChange={setInviteOpen}
          onInvited={() => {
            void query.refetch();
          }}
        />
      ) : null}
    </div>
  );
}
