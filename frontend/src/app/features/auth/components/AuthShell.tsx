import Link from "next/link";

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <main className="min-h-screen bg-[#020617] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-4xl border border-white/10 bg-[#1E293B]/70 shadow-2xl backdrop-blur lg:grid-cols-[0.95fr_1.05fr]">
          <section className="relative hidden overflow-hidden bg-[#020617] p-10 lg:block">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#10B98122,transparent_35%),radial-gradient(circle_at_bottom_right,#3B82F622,transparent_30%)]" />
            <div className="relative z-10 flex h-full flex-col justify-between">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10B981] text-sm font-black text-[#020617]">
                  TJ
                </div>
                <span className="text-2xl font-black tracking-tight">
                  Tijari
                </span>
              </Link>

              <div>
                <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
                  Business clarity starts here
                </p>
                <h1 className="max-w-md text-4xl font-black tracking-tight">
                  Track stock, sales, invoices, and profit in one place.
                </h1>
                <p className="mt-5 max-w-md leading-7 text-slate-300">
                  Tijari gives African businesses the simple operating system
                  they need to run smarter every day.
                </p>
              </div>
            </div>
          </section>

          <section className="p-6 sm:p-10">
            <div className="mx-auto w-full max-w-md">
              <Link href="/" className="mb-8 flex items-center gap-3 lg:hidden">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10B981] text-sm font-black text-[#020617]">
                  TJ
                </div>
                <span className="text-2xl font-black tracking-tight">
                  Tijari
                </span>
              </Link>

              <div className="mb-8">
                <h1 className="text-3xl font-black tracking-tight">{title}</h1>
                <p className="mt-3 leading-7 text-slate-300">{subtitle}</p>
              </div>

              {children}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
