"use client";

import { useEffect, useState } from "react";
import PerformanceBrief from "@/components/PerformanceBrief";
import ReviewTimeline from "@/components/ReviewTimeline";
import ScoreInput from "@/components/ScoreInput";
import { checkDraft } from "@/lib/ai";
import { errorMessage, formatMonth } from "@/lib/utils";
import {
  SCORE_DIMENSIONS,
  type DraftCheckResult,
  type Person,
  type Review,
  type ReviewInsert,
  type Score,
  type ScoreKey,
  type Scores,
} from "@/types";

type DraftScores = Record<ScoreKey, Score | null>;

const EMPTY_SCORES: DraftScores = {
  output_quality: null,
  attendance: null,
  teamwork: null,
};

function toScores({
  output_quality,
  attendance,
  teamwork,
}: DraftScores): Scores | null {
  return output_quality && attendance && teamwork
    ? { output_quality, attendance, teamwork }
    : null;
}

interface ReviewDrawerProps {
  employee: Person;
  reviews: Review[];
  month: string;
  reviewerName: string;
  onClose: () => void;
  onSubmit: (review: ReviewInsert) => Promise<void>;
}

export default function ReviewDrawer({
  employee,
  reviews,
  month,
  reviewerName,
  onClose,
  onSubmit,
}: ReviewDrawerProps) {
  const [scores, setScores] = useState<DraftScores>(EMPTY_SCORES);
  const [comment, setComment] = useState("");
  const [check, setCheck] = useState<DraftCheckResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const alreadyReviewed = reviews.some((r) => r.review_month === month);
  const complete = toScores(scores);
  const canSubmit =
    complete !== null && comment.trim().length > 0 && !submitting;
  const hasPlaceholder = /\[[^\]]+\]/.test(comment);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function updateScore(key: ScoreKey, value: Score) {
    setScores((prev) => ({ ...prev, [key]: value }));
    setCheck(null);
  }

  function updateComment(value: string) {
    setComment(value);
    setCheck(null);
  }

  async function runCheck() {
    if (!complete) return;
    setChecking(true);
    setError(null);
    try {
      setCheck(
        await checkDraft({
          employeeName: employee.name,
          month,
          scores: complete,
          comment: comment.trim(),
        }),
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setChecking(false);
    }
  }

  async function submit() {
    if (!complete) return;
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        employee_id: employee.id,
        employee_name: employee.name,
        employee_role: employee.title,
        reviewer_name: reviewerName,
        review_month: month,
        ...complete,
        comment: comment.trim(),
      });
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div className="absolute inset-0 bg-slate-900/30" onClick={onClose} />
      <div className="animate-slide-in absolute inset-y-0 right-0 flex w-full flex-col border-l border-slate-200 bg-white sm:max-w-md">
        <header className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div className="min-w-0">
            <h2 id="drawer-title" className="truncate text-base font-semibold">
              {employee.name}
            </h2>
            <p className="truncate text-sm text-slate-500">
              {employee.title} · {employee.department}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-4 py-4">
          <PerformanceBrief
            employeeName={employee.name}
            reviews={reviews}
            audience="manager"
          />

          {alreadyReviewed ? (
            <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              {formatMonth(month)} review submitted. Full history is below.
            </p>
          ) : (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  {formatMonth(month)} review
                </h3>
                <span className="text-xs text-slate-400">
                  1 below · 3 meets · 5 exceptional
                </span>
              </div>

              {SCORE_DIMENSIONS.map(({ key, label }) => (
                <ScoreInput
                  key={key}
                  label={label}
                  value={scores[key]}
                  onChange={(v) => updateScore(key, v)}
                />
              ))}

              <div>
                <label
                  htmlFor="comment"
                  className="mb-1.5 flex items-baseline justify-between text-sm font-medium"
                >
                  Comment
                  <span className="text-xs font-normal tabular-nums text-slate-400">
                    {comment.length}/2000
                  </span>
                </label>
                <textarea
                  id="comment"
                  rows={5}
                  maxLength={2000}
                  value={comment}
                  onChange={(e) => updateComment(e.target.value)}
                  placeholder="Specific examples help: what was delivered, and how it landed with the team."
                  className="w-full resize-y rounded-md border border-slate-200 px-3 py-2 text-sm outline-none placeholder:text-slate-400 focus:border-slate-400"
                />
                {hasPlaceholder && (
                  <p className="mt-1 text-xs text-amber-700">
                    Replace the bracketed placeholders before submitting.
                  </p>
                )}
              </div>

              {check && (
                <div className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm">
                  <div className="flex flex-wrap gap-1.5">
                    {check.scoreMismatch && (
                      <span className="rounded border border-red-200 bg-red-50 px-1.5 py-0.5 text-xs font-medium text-red-700">
                        Score mismatch
                      </span>
                    )}
                    {check.tooVague && (
                      <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-xs font-medium text-amber-700">
                        Too vague
                      </span>
                    )}
                    {!check.scoreMismatch && !check.tooVague && (
                      <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-xs font-medium text-emerald-700">
                        Consistent and specific
                      </span>
                    )}
                  </div>
                  {check.issues.length > 0 && (
                    <ul className="list-disc space-y-1 pl-4 text-slate-600">
                      {check.issues.map((issue) => (
                        <li key={issue}>{issue}</li>
                      ))}
                    </ul>
                  )}
                  {check.suggestedRewrite && (
                    <div className="border-t border-slate-200 pt-2">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        Suggested rewrite
                      </p>
                      <p className="mt-1 text-slate-800">
                        {check.suggestedRewrite}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          updateComment(check.suggestedRewrite ?? comment)
                        }
                        className="mt-2 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
                      >
                        Use rewrite
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {reviews.length > 0 && (
            <section>
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                History
              </h3>
              <ReviewTimeline reviews={reviews} />
            </section>
          )}
        </div>

        {!alreadyReviewed && (
          <footer className="space-y-2 border-t border-slate-200 px-4 py-3">
            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={runCheck}
                disabled={!complete || comment.trim().length === 0 || checking}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
              >
                {checking ? "Checking…" : "Check Draft"}
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={!canSubmit}
                className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {submitting ? "Submitting…" : "Submit review"}
              </button>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}
