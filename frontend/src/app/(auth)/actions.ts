"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isEmail, normalizeNigerianPhone } from "@/lib/phone";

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
  formData: FormData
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

  const { data, error } = await supabase.auth.signUp({
    email: email.toLowerCase(),
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
      data: {
        full_name: fullName,
        business_name: businessName,
        phone,
      },
    },
  });

  if (error) {
    return {
      error: error.message,
    };
  }

  revalidatePath("/", "layout");

  if (data.session) {
    redirect("/dashboard");
  }

  return {
    message:
      "Account created. Check your email to confirm your account, then log in.",
  };
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData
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
        error: "Invalid email address or phone number.",
      };
    }

    const adminSupabase = createAdminClient();

    const { data: profile, error: profileError } = await adminSupabase
      .from("profiles")
      .select("email")
      .eq("phone", phone)
      .maybeSingle();

    if (profileError || !profile?.email) {
      return {
        error: "Invalid login details.",
      };
    }

    loginEmail = profile.email.toLowerCase();
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: loginEmail,
    password,
  });

  if (error) {
    return {
      error: "Invalid login details.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signOutAction() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect("/login");
}