"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isEmail, normalizeNigerianPhone } from "@/lib/phone";
import { ensureBusinessOnboarding } from "@/services/onboarding.service";

export type AuthActionState = {
  error?: string;
  message?: string;
};

const signUpSchema = z.object({
  fullName: z.string().min(2, "Full name is required."),
  businessName: z.string().min(2, "Business name is required."),
  phone: z.string().min(8, "Phone number is required."),
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

const signInSchema = z.object({
  identifier: z.string().min(3, "Enter your email address or phone number."),
  password: z.string().min(1, "Password is required."),
});
export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    fullName: formData.get("fullName"),
    businessName: formData.get("businessName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid signup details.",
    };
  }

  const { fullName, businessName, email, password } = parsed.data;

  let phone: string;

  try {
    phone = normalizeNigerianPhone(parsed.data.phone);
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Enter a valid Nigerian phone number.",
    };
  }

  const supabase = await createClient();
  const origin = (await headers()).get("origin");

  let signUpResult: Awaited<ReturnType<typeof supabase.auth.signUp>>;

  try {
    signUpResult = await supabase.auth.signUp({
      email: email.toLowerCase(),
      password,
      options: {
        // NOTE: this must match the actual route file location. The route
        // lives at src/app/(auth)/callback/route.ts — the "(auth)" segment
        // is a route group and does NOT appear in the URL, so the real path
        // is "/callback", not "/auth/callback". The old value here 404'd on
        // every email confirmation link.
        emailRedirectTo: `${origin}/callback`,
        data: {
          full_name: fullName,
          business_name: businessName,
          phone,
        },
      },
    });
  } catch {
    return {
      error:
        "Could not connect to authentication service. Check your Supabase environment variables.",
    };
  }

  if (signUpResult.error) {
    return {
      error: signUpResult.error.message,
    };
  }

  if (signUpResult.data.user?.id) {
    try {
      await ensureBusinessOnboarding({
        userId: signUpResult.data.user.id,
        fullName,
        businessName,
        email,
        phone,
      });
    } catch (error) {
      return {
        error:
          error instanceof Error
            ? error.message
            : "Account created, but business setup failed.",
      };
    }
  }

  revalidatePath("/", "layout");

  if (signUpResult.data.session) {
    redirect("/dashboard");
  }

  return {
    message:
      "Account created. Check your email to confirm your account, then log in.",
  };
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse({
    identifier: formData.get("identifier"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid login details.",
    };
  }

  const { identifier, password } = parsed.data;

  let loginEmail = identifier.trim().toLowerCase();

  if (!isEmail(loginEmail)) {
    let phone: string;

    try {
      phone = normalizeNigerianPhone(identifier);
    } catch {
      return {
        error: "Enter a valid email address or Nigerian phone number.",
      };
    }

    let profileResult;

    try {
      const adminSupabase = createAdminClient();

      profileResult = await adminSupabase
        .from("profiles")
        .select("email, phone, full_name")
        .eq("phone", phone)
        .maybeSingle();
    } catch {
      return {
        error:
          "Could not check phone login. Confirm SUPABASE_SECRET_KEY is correct.",
      };
    }

    if (profileResult.error) {
      return {
        error: `Phone lookup failed: ${profileResult.error.message}`,
      };
    }

    if (!profileResult.data?.email) {
      return {
        error:
          "No account found with this phone number. Try logging in with your email.",
      };
    }

    loginEmail = profileResult.data.email.toLowerCase();
  }

  const supabase = await createClient();

  let loginResult;

  try {
    loginResult = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    });
  } catch {
    return {
      error:
        "Could not connect to authentication service. Check Supabase environment variables.",
    };
  }

  if (loginResult.error) {
    return {
      error: loginResult.error.message,
    };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signInWithGoogleAction() {
  const supabase = await createClient();
  const origin = (await headers()).get("origin");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/callback?next=/dashboard`,
    },
  });

  if (error || !data?.url) {
    redirect("/login?message=Could not start Google sign-in. Try again.");
  }

  redirect(data.url);
}

const onboardSchema = z.object({
  businessName: z.string().min(2, "Business name is required."),
  phone: z.string().optional(),
});

export async function completeOnboardingAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = onboardSchema.safeParse({
    businessName: formData.get("businessName"),
    phone: formData.get("phone") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid business details.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  let phone = parsed.data.phone?.trim() ?? "";

  if (phone) {
    try {
      phone = normalizeNigerianPhone(phone);
    } catch (error) {
      return {
        error:
          error instanceof Error
            ? error.message
            : "Enter a valid Nigerian phone number, or leave it blank.",
      };
    }
  }

  const fullName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Business Owner";

  try {
    await ensureBusinessOnboarding({
      userId: user.id,
      fullName,
      businessName: parsed.data.businessName,
      email: user.email ?? "",
      phone,
    });
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Could not finish setting up your business.",
    };
  }

  const next = (formData.get("next") as string) || "/dashboard";

  revalidatePath("/", "layout");
  redirect(next);
}

export async function signOutAction() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect("/login");
}
