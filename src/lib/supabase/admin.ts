import { createClient } from "@supabase/supabase-js";
import { getServerEnv, getSupabasePublicConfig } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Privileged server-only Supabase client.
 * Strictly reserved for controlled server actions (e.g. verifying an invitation code+email preview
 * without exposing `public.workspace_invitations` to the `anon` role).
 * NEVER import this module into Client Components.
 */
export function createAdminSupabaseClient() {
  if (typeof window !== "undefined") {
    throw new Error(
      "createAdminSupabaseClient cannot be called in browser code.",
    );
  }

  const { url } = getSupabasePublicConfig();
  const { SUPABASE_SECRET_KEY } = getServerEnv();

  if (!SUPABASE_SECRET_KEY) {
    throw new Error(
      "Missing SUPABASE_SECRET_KEY for server-only administrative operation.",
    );
  }

  return createClient<Database>(url, SUPABASE_SECRET_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
