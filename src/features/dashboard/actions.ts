"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getActionContext } from "@/features/quick-actions/server/context";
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
  id: string,
  status: CommitmentStatus,
): Promise<ActionResult> {
  const parsed = statusSchema.safeParse(status);
  if (!parsed.success || !id) {
    return { ok: false, error: "Invalid commitment status update." };
  }

  const resolved = await getActionContext();
  if (!resolved.ok) {
    return { ok: false, error: resolved.error };
  }

  const { error } = await resolved.ctx.supabase
    .from("commitments")
    .update({ status: parsed.data })
    .eq("id", id)
    .eq("created_by", resolved.ctx.userId);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/reviews");
  return { ok: true };
}
