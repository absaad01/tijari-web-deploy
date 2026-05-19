import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AuthShell } from "@/app/features/auth/components/AuthShell";
import { SignupForm } from "@/app/features/auth/components/SignupForm";

export default async function SignupPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (data?.claims?.sub) {
    redirect("/dashboard");
  }

  return (
    <AuthShell
      title="Create your workspace"
      subtitle="Start with a free Tijari account and set up your business workspace."
    >
      <SignupForm />
    </AuthShell>
  );
}
