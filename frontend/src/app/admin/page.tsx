import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import { adminListBusinessesAction } from "./actions";
import { BusinessDirectory } from "@/features/admin/components/BusinessDirectory";

export default async function AdminPage() {
  const { userId } = await requireUser();

  if (!isAdminUser(userId)) {
    redirect("/dashboard");
  }

  const businesses = await adminListBusinessesAction();

  return (
    <main className="min-h-screen bg-[#020617] px-4 py-8 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
              Admin
            </p>
            <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
              Manage subscriptions
            </h1>
          </div>

          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm font-bold text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={16} /> Dashboard
          </Link>
        </div>

        <p className="text-sm text-slate-400">
          Every business you have. The amber dot means a business has
          requested a plan it isn&apos;t on yet — tap a card for full
          subscription details and its request history.
        </p>

        <BusinessDirectory initialBusinesses={businesses} />
      </div>
    </main>
  );
}
