import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Google (and any other OAuth) sign-ins land here on their very first
      // login with no business yet — email/password sign-up creates the
      // business up front in signUpAction, but OAuth users never filled
      // that form. Send first-timers to a short onboarding step instead of
      // straight into a dashboard with no business_id to query against.
      const userId = data.user?.id;

      if (userId) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("business_id")
          .eq("id", userId)
          .maybeSingle();

        if (!profile?.business_id) {
          return NextResponse.redirect(
            new URL(
              `/onboard?next=${encodeURIComponent(next)}`,
              requestUrl.origin,
            ),
          );
        }
      }

      return NextResponse.redirect(new URL(next, requestUrl.origin));
    }
  }

  return NextResponse.redirect(
    new URL("/login?message=Could not authenticate user", requestUrl.origin),
  );
}
