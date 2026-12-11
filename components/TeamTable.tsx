"use client";

import { useMemo, useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { averageScore } from "@/lib/score";
import { formatMonth } from "@/lib/utils";
import type { Person, TeamRow } from "@/types";

type Filter = "all" | "pending" | "reviewed";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "reviewed", label: "Reviewed" },
];

interface TeamTableProps {
  rows: TeamRow[];
  onSelect: (employee: Person) => void;
}

export default function TeamTable({ rows, onSelect }: TeamTableProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const reviewed = rows.filter((r) => r.reviewedThisMonth).length;
  const counts: Record<Filter, number> = {
    all: rows.length,
    pending: rows.length - reviewed,
    reviewed,
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(({ employee, reviewedThisMonth }) => {
      if (filter === "pending" && reviewedThisMonth) return false;
      if (filter === "reviewed" && !reviewedThisMonth) return false;
      return (
        !q ||
        `${employee.name} ${employee.title} ${employee.department}`
          .toLowerCase()
          .includes(q)
      );
    });
  }, [rows, query, filter]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search team"
          className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none placeholder:text-slate-400 focus:border-slate-400 sm:w-64"
        />
        <div
          className="inline-flex rounded-md border border-slate-200 bg-white p-0.5"
          role="group"
          aria-label="Filter by status"
        >
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`rounded px-2.5 py-1 text-xs font-medium ${
                filter === value
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {label}{" "}
              <span className="tabular-nums opacity-70">{counts[value]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-2 font-medium">Employee</th>
                <th className="hidden px-3 py-2 font-medium sm:table-cell">
                  Department
                </th>
                <th className="px-3 py-2 text-right font-medium">Latest avg</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="hidden px-3 py-2 sm:table-cell">
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-3 py-8 text-center text-slate-500"
                  >
                    No matching employees.
                  </td>
                </tr>
              )}
              {visible.map(({ employee, latest, reviewedThisMonth }) => (
                <tr key={employee.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => onSelect(employee)}
                      className="text-left"
                    >
                      <span className="block font-medium">{employee.name}</span>
                      <span className="block text-xs text-slate-500">
                        {employee.title}
                      </span>
                    </button>
                  </td>
                  <td className="hidden px-3 py-2.5 text-slate-600 sm:table-cell">
                    {employee.department}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    {latest ? (
                      <>
                        <span className="font-medium tabular-nums">
                          {averageScore(latest).toFixed(1)}
                        </span>
                        <span className="block text-xs text-slate-400">
                          {formatMonth(latest.review_month, "short")}
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge reviewed={reviewedThisMonth} />
                  </td>
                  <td className="hidden px-3 py-2.5 text-right sm:table-cell">
                    <button
                      type="button"
                      onClick={() => onSelect(employee)}
                      className={
                        reviewedThisMonth
                          ? "rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-white"
                          : "rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
                      }
                    >
                      {reviewedThisMonth ? "View" : "Review"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
