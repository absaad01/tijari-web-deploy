import { OnboardForm } from "@/features/auth/components/OnboardForm";

export default async function OnboardPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#020617] px-4 py-12 text-white sm:px-6">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#1E293B]/70 p-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          One last step
        </p>
        <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
          Set up your business
        </h1>
        <p className="mt-3 leading-7 text-slate-300">
          Tell us your business name so we can set up your workspace and
          start your 14-day free trial.
        </p>

        <div className="mt-6">
          <OnboardForm next={next ?? "/dashboard"} />
        </div>
      </div>
    </main>
  );
}
