"use client";

import { useEffect, useState } from "react";
import { fetchBrief } from "@/lib/ai";
import { errorMessage } from "@/lib/utils";
import type { BriefRequest, Review, UserRole } from "@/types";

type BriefState =
  | { status: "loading" }
  | { status: "ready"; brief: string }
  | { status: "error"; message: string };

const cache = new Map<string, string>();

interface PerformanceBriefProps {
  employeeName: string;
  reviews: Review[];
  audience: UserRole;
}

export default function PerformanceBrief({
  employeeName,
  reviews,
  audience,
}: PerformanceBriefProps) {
  const recent = reviews.slice(0, 3);
  if (recent.length === 0) return null;

  const cacheKey = `${audience}:${recent.map((r) => r.id).join(",")}`;
  return (
    <BriefBody
      key={cacheKey}
      cacheKey={cacheKey}
      employeeName={employeeName}
      reviews={recent}
      audience={audience}
    />
  );
}

function BriefBody({
  cacheKey,
  employeeName,
  reviews,
  audience,
}: PerformanceBriefProps & { cacheKey: string }) {
  const [request] = useState<Omit<BriefRequest, "action">>(() => ({
    employeeName,
    audience,
    reviews: reviews.map(
      ({ review_month, comment, output_quality, attendance, teamwork }) => ({
        review_month,
        comment,
        output_quality,
        attendance,
        teamwork,
      }),
    ),
  }));
  const [state, setState] = useState<BriefState>(() => {
    const cached = cache.get(cacheKey);
    return cached ? { status: "ready", brief: cached } : { status: "loading" };
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (cache.has(cacheKey)) return;
    let cancelled = false;
    fetchBrief(request)
      .then(({ brief }) => {
        cache.set(cacheKey, brief);
        if (!cancelled) setState({ status: "ready", brief });
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setState({ status: "error", message: errorMessage(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [cacheKey, request, attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }

  return (
    <section className="rounded-md border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {reviews.length}-month brief
        </h2>
        <span className="text-xs text-slate-400">AI summary</span>
      </div>

      {state.status === "loading" && (
        <div className="space-y-2" aria-label="Generating brief">
          <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-11/12 animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-3/4 animate-pulse rounded bg-slate-100" />
        </div>
      )}
      {state.status === "ready" && (
        <p className="text-sm leading-relaxed text-slate-700">{state.brief}</p>
      )}
      {state.status === "error" && (
        <p className="text-sm text-slate-600">
          {state.message}{" "}
          <button
            type="button"
            onClick={retry}
            className="font-medium text-slate-900 underline underline-offset-2"
          >
            Retry
          </button>
        </p>
      )}
    </section>
  );
}
