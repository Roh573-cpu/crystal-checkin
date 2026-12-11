"use client";

import { useEffect, useState } from "react";
import { buildSeedReviews } from "@/lib/seed";
import { hasReviews, seedReviews } from "@/lib/supabase";
import { errorMessage } from "@/lib/utils";

interface SeedButtonProps {
  onSeeded?: () => void;
}

export default function SeedButton({ onSeeded }: SeedButtonProps) {
  const [empty, setEmpty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    hasReviews()
      .then((has) => setEmpty(!has))
      .catch((err: unknown) => setError(errorMessage(err)));
  }, []);

  async function handleSeed() {
    setBusy(true);
    setError(null);
    try {
      await seedReviews(buildSeedReviews());
      setEmpty(false);
      onSeeded?.();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (!empty && !error) return null;

  return (
    <div className="flex items-center gap-3">
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
      {empty && (
        <button
          type="button"
          onClick={handleSeed}
          disabled={busy}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
        >
          {busy ? "Seeding…" : "Seed Demo Data"}
        </button>
      )}
    </div>
  );
}
