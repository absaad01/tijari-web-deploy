import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  // getClaims() makes a real network call to Supabase on EVERY request
  // this proxy matches (which is nearly every route). With no timeout,
  // a slow/unreachable/paused Supabase project hangs every single page
  // load forever with no error anywhere. A hard timeout here means a
  // Supabase outage degrades the app (users briefly treated as logged
  // out) instead of freezing it completely and silently.
  try {
    await Promise.race([
      supabase.auth.getClaims(),
      new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("Supabase auth check timed out after 5s")),
          5000,
        ),
      ),
    ]);
  } catch (error) {
    console.error(
      "[proxy] Supabase auth check failed or timed out:",
      error instanceof Error ? error.message : error,
    );
  }

  return supabaseResponse;
}
