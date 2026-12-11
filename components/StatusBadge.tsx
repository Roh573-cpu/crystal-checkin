export default function StatusBadge({ reviewed }: { reviewed: boolean }) {
  const tone = reviewed
    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
    : "border-amber-200 bg-amber-50 text-amber-700";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${tone}`}
    >
      <span
        className={`size-1.5 rounded-full ${reviewed ? "bg-emerald-500" : "bg-amber-500"}`}
      />
      {reviewed ? "Reviewed" : "Pending"}
    </span>
  );
}
