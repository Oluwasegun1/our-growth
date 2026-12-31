"use client";

import { SearchInput } from "@/components/forms/search-input";

export interface QuickActionSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function QuickActionSearch({
  value,
  onChange,
  placeholder = "Search actions (e.g. prayer, wedding, reading)…",
}: QuickActionSearchProps) {
  return (
    <SearchInput
      aria-label="Search quick actions"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onClear={() => onChange("")}
      placeholder={placeholder}
    />
  );
}
