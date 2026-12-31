"use client";

import { Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppButton } from "@/components/ui/app-button";
import {
  QUICK_ACTIONS,
  QUICK_ACTION_GROUPS,
} from "@/features/quick-actions/config/quick-actions";
import type { QuickActionDefinition } from "@/features/quick-actions/types/quick-actions";

export interface QuickActionMenuProps {
  onSelect: (action: QuickActionDefinition) => void;
  label?: string;
}

export function QuickActionMenu({
  onSelect,
  label = "New entry",
}: QuickActionMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <AppButton variant="outline" size="sm" leftIcon={<Plus />}>
          {label}
        </AppButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-96 w-64 overflow-y-auto">
        {QUICK_ACTION_GROUPS.map((group, idx) => {
          const items = QUICK_ACTIONS.filter((a) => a.group === group.id);
          return (
            <div key={group.id}>
              {idx > 0 ? <DropdownMenuSeparator /> : null}
              <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
              <DropdownMenuGroup>
                {items.map((action) => {
                  const Icon = action.icon;
                  return (
                    <DropdownMenuItem
                      key={action.id}
                      onSelect={() => onSelect(action)}
                      className="min-h-10 cursor-pointer gap-2.5"
                    >
                      <Icon className="size-4 text-text-secondary" aria-hidden="true" />
                      <span className="truncate">{action.title}</span>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuGroup>
            </div>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
