"use client";

import { useEffect, useState } from "react";
import AppHeader from "@/components/AppHeader";
import PerformanceBrief from "@/components/PerformanceBrief";
import ReviewTimeline from "@/components/ReviewTimeline";
import { signOut, useRequireRole } from "@/lib/session";
import { fetchEmployeeReviews } from "@/lib/supabase";
import { errorMessage } from "@/lib/utils";
import type { Review } from "@/types";

export default function EmployeePage() {
  const session = useRequireRole("employee");
  const personId = session?.person.id;
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!personId) return;
    let cancelled = false;
    fetchEmployeeReviews(personId)
      .then((data) => {
        if (!cancelled) setReviews(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [personId]);

  if (!session) return null;

  return (
    <>
      <AppHeader session={session} onSwitch={signOut} />
      <main className="mx-auto max-w-2xl space-y-6 px-4 py-6">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            {session.person.name}
          </h1>
          <p className="text-sm text-slate-500">
            {session.person.title} · {session.person.department}
          </p>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        ) : loading ? (
          <div className="h-48 animate-pulse rounded-md border border-slate-200 bg-white" />
        ) : (
          <>
            <PerformanceBrief
              employeeName={session.person.name}
              reviews={reviews}
              audience="employee"
            />
            <section>
              <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                Review history
              </h2>
              <ReviewTimeline reviews={reviews} />
            </section>
          </>
        )}
      </main>
    </>
  );
}
