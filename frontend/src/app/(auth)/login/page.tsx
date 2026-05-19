import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AuthShell } from "@/app/features/auth/components/AuthShell";
import { LoginForm } from "@/app/features/auth/components/LoginForm";

export default async function LoginPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (data?.claims?.sub) {
    redirect("/dashboard");
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to continue managing your business with Tijari."
    >
      <LoginForm />
    </AuthShell>
  );
}
