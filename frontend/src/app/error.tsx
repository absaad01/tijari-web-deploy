"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error(error);

  return (
    <html lang="en">
      <body>
        <main className="flex min-h-screen items-center justify-center bg-[#020617] px-4 text-white">
          <section className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#1E293B]/70 p-6 text-center shadow-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-red-300">
              Something went wrong
            </p>

            <h1 className="mt-4 text-3xl font-black">
              Tijari hit an unexpected error.
            </h1>

            <p className="mt-3 leading-7 text-slate-300">
              Try again. If this keeps happening, refresh the page or contact
              support.
            </p>

            <button
              type="button"
              onClick={reset}
              className="mt-6 rounded-xl bg-[#10B981] px-5 py-3 text-sm font-black text-[#020617] transition hover:bg-emerald-400"
            >
              Try Again
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
