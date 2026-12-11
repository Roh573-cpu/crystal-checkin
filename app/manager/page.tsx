"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AppHeader from "@/components/AppHeader";
import ReviewDrawer from "@/components/ReviewDrawer";
import SeedButton from "@/components/SeedButton";
import TeamTable from "@/components/TeamTable";
import { EMPLOYEES } from "@/lib/roster";
import { signOut, useRequireRole } from "@/lib/session";
import { fetchAllReviews, insertReview } from "@/lib/supabase";
import { currentMonth, errorMessage, formatMonth } from "@/lib/utils";
import type { Person, Review, ReviewInsert, TeamRow } from "@/types";

const byMonthDesc = (a: Review, b: Review) =>
  b.review_month.localeCompare(a.review_month);

export default function ManagerPage() {
  const session = useRequireRole("manager");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Person | null>(null);
  const [month, setMonth] = useState("");

  useEffect(() => {
    setMonth(currentMonth());
  }, []);

  const load = useCallback(async () => {
    try {
      setReviews(await fetchAllReviews());
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const rows = useMemo<TeamRow[]>(
    () =>
      EMPLOYEES.map((employee) => {
        const own = reviews.filter((r) => r.employee_id === employee.id);
        return {
          employee,
          latest: own[0] ?? null,
          reviewedThisMonth: own.some((r) => r.review_month === month),
        };
      }),
    [reviews, month],
  );

  const selectedReviews = useMemo(
    () =>
      selected ? reviews.filter((r) => r.employee_id === selected.id) : [],
    [reviews, selected],
  );

  const closeDrawer = useCallback(() => setSelected(null), []);

  const handleSubmit = useCallback(async (review: ReviewInsert) => {
    const saved = await insertReview(review);
    setReviews((prev) => [saved, ...prev].sort(byMonthDesc));
    setSelected(null);
  }, []);

  if (!session) return null;

  const reviewedCount = rows.filter((r) => r.reviewedThisMonth).length;

  return (
    <>
      <AppHeader session={session} onSwitch={signOut} />
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              Team overview
            </h1>
            <p className="text-sm text-slate-500">
              {formatMonth(month)} · {reviewedCount} of {rows.length} reviewed
            </p>
          </div>
          {!error && <SeedButton onSeeded={load} />}
        </div>

        <div className="h-1 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full bg-slate-900 transition-all"
            style={{ width: `${(reviewedCount / rows.length) * 100}%` }}
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        ) : loading ? (
          <div className="h-64 animate-pulse rounded-md border border-slate-200 bg-white" />
        ) : (
          <TeamTable rows={rows} onSelect={setSelected} />
        )}
      </main>

      {selected && (
        <ReviewDrawer
          key={selected.id}
          employee={selected}
          reviews={selectedReviews}
          month={month}
          reviewerName={session.person.name}
          onClose={closeDrawer}
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
}
