import type { Score } from "@/types";

const OPTIONS: Score[] = [1, 2, 3, 4, 5];

interface ScoreInputProps {
  label: string;
  value: Score | null;
  onChange: (value: Score) => void;
}

export default function ScoreInput({
  label,
  value,
  onChange,
}: ScoreInputProps) {
  return (
    <div role="radiogroup" aria-label={label}>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-sm font-medium text-slate-800">{label}</span>
        <span className="text-xs tabular-nums text-slate-500">
          {value ? `${value}/5` : "Not scored"}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={value === option}
            onClick={() => onChange(option)}
            className={`h-9 rounded-md border text-sm font-medium tabular-nums transition-colors ${
              value === option
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
