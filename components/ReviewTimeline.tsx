import { averageScore } from "@/lib/score";
import { formatDate, formatMonth } from "@/lib/utils";
import { SCORE_DIMENSIONS, type Review } from "@/types";

export default function ReviewTimeline({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
        No reviews yet.
      </p>
    );
  }

  return (
    <ol className="relative space-y-6 border-l border-slate-200 pl-5">
      {reviews.map((review) => (
        <li key={review.id} className="relative">
          <span className="absolute -left-[25px] top-1.5 size-2 rounded-full border border-slate-400 bg-white" />
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-sm font-semibold">
              {formatMonth(review.review_month)}
            </h3>
            <span className="text-sm tabular-nums">
              <span className="font-semibold">
                {averageScore(review).toFixed(1)}
              </span>
              <span className="text-slate-400"> avg</span>
            </span>
          </div>
          <dl className="mt-2 grid grid-cols-3 gap-2">
            {SCORE_DIMENSIONS.map(({ key, label }) => (
              <div
                key={key}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5"
              >
                <dt className="truncate text-xs text-slate-500">{label}</dt>
                <dd className="text-sm font-medium tabular-nums">
                  {review[key]}
                  <span className="text-slate-400">/5</span>
                </dd>
              </div>
            ))}
          </dl>
          {review.comment && (
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {review.comment}
            </p>
          )}
          <p className="mt-1.5 text-xs text-slate-500">
            {review.reviewer_name} · {formatDate(review.created_at)}
          </p>
        </li>
      ))}
    </ol>
  );
}
