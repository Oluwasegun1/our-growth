import { headers } from "next/headers";
import { getPublicEnv } from "@/lib/env";

function isLocalOrigin(origin: string): boolean {
  try {
    const { hostname } = new URL(origin);
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "::1" ||
      hostname === "[::1]"
    );
  } catch {
    return false;
  }
}

function getFirstHeaderValue(value: string | null): string | undefined {
  const first = value?.split(",")[0]?.trim();
  return first || undefined;
}

/**
 * Resolves the canonical origin URL for links sent in emails/redirects.
 * Automatically adapts to the active deployment host (Netlify, Vercel, custom
 * domain, preview deployments, or localhost) when called inside a Server
 * Action or Route Handler.
 */
export async function getRequestAppUrl(): Promise<string> {
  let requestOrigin: string | undefined;
  try {
    const h = await headers();
    const host =
      getFirstHeaderValue(h.get("x-forwarded-host")) ||
      getFirstHeaderValue(h.get("host"));
    if (host) {
      const proto =
        getFirstHeaderValue(h.get("x-forwarded-proto")) ||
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
      const explicitIsLocal = isLocalOrigin(explicitOrigin);
      const requestIsLocal = !requestOrigin || isLocalOrigin(requestOrigin);

      if (!explicitIsLocal || requestIsLocal) {
        return explicitOrigin;
      }
    } catch {
      // Ignore invalid explicit URL and fall back
    }
  }

  const fallbackOrigin = getPublicEnv().NEXT_PUBLIC_APP_URL;
  if (requestOrigin && !isLocalOrigin(requestOrigin)) {
    return requestOrigin;
  }
  if (!isLocalOrigin(fallbackOrigin)) {
    return fallbackOrigin;
  }

  return requestOrigin || fallbackOrigin;
}
