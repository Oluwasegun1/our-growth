import { headers } from "next/headers";
import { getPublicEnv } from "@/lib/env";

/**
 * Resolves the canonical origin URL for links sent in emails/redirects.
 * Automatically adapts to the active deployment host (Vercel, custom domain,
 * preview deployments, or localhost) when called inside a Server Action or Route Handler.
 */
export async function getRequestAppUrl(): Promise<string> {
  let requestOrigin: string | undefined;
  try {
    const h = await headers();
    const host = h.get("x-forwarded-host") || h.get("host");
    if (host) {
      const proto =
        h.get("x-forwarded-proto") ||
        (host.startsWith("localhost") || host.startsWith("127.0.0.1")
          ? "http"
          : "https");
      requestOrigin = new URL(`${proto}://${host}`).origin;
    }
  } catch {
    // Called outside a request context — fall back to env detection
  }

  // Explicit override takes precedence (unless it points to localhost while serving a deployed host)
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicit) {
    try {
      const explicitOrigin = new URL(explicit).origin;
      const explicitIsLocal =
        explicitOrigin.includes("localhost") ||
        explicitOrigin.includes("127.0.0.1");
      const requestIsLocal =
        !requestOrigin ||
        requestOrigin.includes("localhost") ||
        requestOrigin.includes("127.0.0.1");

      if (!explicitIsLocal || requestIsLocal) {
        return explicitOrigin;
      }
    } catch {
      // Ignore invalid explicit URL and fall back
    }
  }

  return requestOrigin || getPublicEnv().NEXT_PUBLIC_APP_URL;
}
