"use client";

import { useState, useTransition } from "react";
import { Search } from "lucide-react";
import {
  adminSearchBusinessesAction,
  type AdminBusinessResult,
} from "@/app/admin/actions";
import { PlanButtons } from "./PlanButtons";

export function AdminSearchPanel() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AdminBusinessResult[]>([]);
  const [isPending, startTransition] = useTransition();
  const [searched, setSearched] = useState(false);

  function handleSearch(value: string) {
    setQuery(value);

    if (value.trim().length < 2) {
      setResults([]);
      setSearched(false);
      return;
    }

    startTransition(async () => {
      const found = await adminSearchBusinessesAction(value);
      setResults(found);
      setSearched(true);
    });
  }

  return (
    <div>
      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
        />
        <input
          value={query}
          onChange={(event) => handleSearch(event.target.value)}
          placeholder="Business name or phone..."
          className="w-full rounded-xl border border-white/10 bg-[#1E293B]/70 py-3 pl-11 pr-4 text-white outline-none placeholder:text-slate-500 focus:border-[#10B981]"
        />
      </div>

      <div className="mt-4 space-y-3">
        {isPending && (
          <p className="text-sm text-slate-500">Searching...</p>
        )}

        {!isPending && searched && results.length === 0 && (
          <p className="text-sm text-slate-500">No matching businesses.</p>
        )}

        {results.map((business) => (
          <div
            key={business.id}
            className="rounded-2xl border border-white/10 bg-[#1E293B]/70 p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-black text-white">
                  {business.name}
                </p>
                <p className="text-xs text-slate-500">
                  {business.ownerName ?? "No owner name"}
                  {business.phone ? ` • ${business.phone}` : ""}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Status: {business.status}
                </p>
              </div>
            </div>

            <div className="mt-3">
              <PlanButtons
                businessId={business.id}
                currentPlan={business.plan}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
