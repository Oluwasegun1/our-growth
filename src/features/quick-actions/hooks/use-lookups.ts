"use client";

import { useQuery } from "@tanstack/react-query";
import {
  listGoalOptionsAction,
  listMemberOptionsAction,
  listProjectOptionsAction,
  listSavingsGoalOptionsAction,
} from "@/features/quick-actions/actions/lookups";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

async function unwrap<T>(promise: Promise<ActionResult<T>>): Promise<T> {
  const result = await promise;
  if (!result.ok || result.data === undefined) {
    throw new Error(result.error ?? "Could not load options.");
  }
  return result.data;
}

export function useGoalOptions() {
  return useQuery({
    queryKey: ["lookups", "goals"],
    queryFn: () => unwrap(listGoalOptionsAction()),
  });
}

export function useProjectOptions() {
  return useQuery({
    queryKey: ["lookups", "projects"],
    queryFn: () => unwrap(listProjectOptionsAction()),
  });
}

export function useMemberOptions() {
  return useQuery({
    queryKey: ["lookups", "members"],
    queryFn: () => unwrap(listMemberOptionsAction()),
  });
}

export function useSavingsGoalOptions() {
  return useQuery({
    queryKey: ["lookups", "savings_goals"],
    queryFn: () => unwrap(listSavingsGoalOptionsAction()),
  });
}
