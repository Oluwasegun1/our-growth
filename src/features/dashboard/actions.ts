"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  decodeCommitmentInstanceId,
  isValidIsoDate,
  matchRecurrenceOnDate,
  parseRecurrence,
  withUpdatedOccurrenceStatus,
} from "@/lib/recurrence";
import {
  friendlyDbError,
  getActionContext,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";
import type { CommitmentStatus } from "@/types/domain";

const statusSchema = z.enum([
  "pending",
  "partial",
  "completed",
  "skipped",
  "rescheduled",
  "unlogged",
]);

export async function updateCommitmentStatusAction(
  rawId: string,
  status: CommitmentStatus,
  explicitDateIso?: string,
): Promise<ActionResult> {
  const parsed = statusSchema.safeParse(status);
  if (!parsed.success || !rawId) {
    return { ok: false, error: "Invalid commitment status update." };
  }

  const { commitmentId, occurrenceDateIso } = decodeCommitmentInstanceId(rawId);
  if (!commitmentId) {
    return { ok: false, error: "Invalid commitment identifier." };
  }

  const resolved = await getActionContext();
  if (!resolved.ok) {
    return { ok: false, error: resolved.error };
  }
  const { supabase, workspaceId } = resolved.ctx;

  const { data: row, error: fetchError } = await supabase
    .from("commitments")
    .select("id, scheduled_date, status, recurrence")
    .eq("id", commitmentId)
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (fetchError || !row) {
    return {
      ok: false,
      error: friendlyDbError(
        fetchError?.message ?? "Commitment not found or not accessible.",
      ),
    };
  }

  const rec = parseRecurrence(row.recurrence);

  if (rec.type === "once") {
    const { error } = await supabase
      .from("commitments")
      .update({ status: parsed.data })
      .eq("id", row.id)
      .eq("workspace_id", workspaceId);

    if (error) {
      return { ok: false, error: friendlyDbError(error.message) };
    }
  } else {
    const targetDate =
      (explicitDateIso && isValidIsoDate(explicitDateIso)
        ? explicitDateIso
        : null) ??
      occurrenceDateIso ??
      new Date().toISOString().slice(0, 10);

    const match = matchRecurrenceOnDate(
      row.scheduled_date,
      row.recurrence,
      targetDate,
    );
    const occurrenceKey = match?.occurrenceKey ?? targetDate;
    const updatedRecurrence = withUpdatedOccurrenceStatus(
      row.recurrence,
      occurrenceKey,
      parsed.data,
    );

    const patch: { recurrence: typeof updatedRecurrence; status?: string } = {
      recurrence: updatedRecurrence,
    };
    if (occurrenceKey === row.scheduled_date) {
      patch.status = parsed.data;
    }

    const { error } = await supabase
      .from("commitments")
      .update(patch)
      .eq("id", row.id)
      .eq("workspace_id", workspaceId);

    if (error) {
      return { ok: false, error: friendlyDbError(error.message) };
    }
  }

  revalidatePath("/dashboard");
  revalidatePath("/calendar");
  revalidatePath("/reviews");
  revalidatePath("/", "layout");
  return { ok: true };
}
