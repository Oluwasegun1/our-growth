import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/goals",
  "/growth",
  "/calendar",
  "/reviews",
  "/plans",
  "/people",
  "/new",
  "/settings",
  "/setup",
] as const;

const GUEST_ONLY_PATHS = ["/sign-in", "/sign-up"] as const;

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isGuestOnlyPath(pathname: string): boolean {
  return GUEST_ONLY_PATHS.some((path) => pathname === path);
}

function copyCookies(source: NextResponse, target: NextResponse): NextResponse {
  for (const cookie of source.cookies.getAll()) {
    target.cookies.set(cookie);
  }
  return target;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([key, value]) =>
          supabaseResponse.headers.set(key, value),
        );
      },
    },
  });

  // IMPORTANT: Do not run code between createServerClient and supabase.auth.getClaims()
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims ?? null;
  const { pathname, search } = request.nextUrl;

  if (!claims && isProtectedPath(pathname)) {
    const signInUrl = request.nextUrl.clone();
    signInUrl.pathname = "/sign-in";
    signInUrl.search = "";
    signInUrl.searchParams.set("next", `${pathname}${search}`);
    return copyCookies(supabaseResponse, NextResponse.redirect(signInUrl));
  }

  if (claims && isGuestOnlyPath(pathname)) {
    const inviteCode = request.nextUrl.searchParams.get("invite");
    const invitedEmail = request.nextUrl.searchParams.get("email");
    const destUrl = request.nextUrl.clone();
    destUrl.search = "";

    if (inviteCode) {
      destUrl.pathname = "/invite";
      destUrl.searchParams.set("code", inviteCode);
      if (invitedEmail) {
        destUrl.searchParams.set("email", invitedEmail);
      }
    } else {
      destUrl.pathname = "/dashboard";
    }

    return copyCookies(supabaseResponse, NextResponse.redirect(destUrl));
  }

  return supabaseResponse;
}
