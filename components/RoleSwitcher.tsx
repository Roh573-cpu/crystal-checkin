"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { EMPLOYEES, MANAGER } from "@/lib/roster";
import type { Person } from "@/types";

interface RoleSwitcherProps {
  onSelect: (person: Person) => void;
}

export default function RoleSwitcher({ onSelect }: RoleSwitcherProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EMPLOYEES.filter((e) =>
      `${e.name} ${e.title} ${e.department}`.toLowerCase().includes(q),
    );
  }, [query]);

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, matches.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open && matches[active]) {
      e.preventDefault();
      onSelect(matches[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="space-y-4">
      <section className="rounded-md border border-slate-200 bg-white p-4">
        <h2 className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Manager
        </h2>
        <button
          type="button"
          onClick={() => onSelect(MANAGER)}
          className="mt-2 flex w-full items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-left text-sm hover:bg-slate-50"
        >
          <span>
            <span className="block font-medium">{MANAGER.name}</span>
            <span className="text-slate-500">{MANAGER.title}</span>
          </span>
          <span className="text-xs text-slate-500">Sign in</span>
        </button>
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-4">
        <h2 className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Employee · {EMPLOYEES.length}
        </h2>
        <div className="relative mt-2">
          <input
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls="employee-list"
            aria-autocomplete="list"
            value={query}
            placeholder="Search by name, role or department"
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={handleKeyDown}
            className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none placeholder:text-slate-400 focus:border-slate-400"
          />
          {open && (
            <ul
              id="employee-list"
              role="listbox"
              className="absolute z-10 mt-1 max-h-64 w-full overflow-y-auto rounded-md border border-slate-200 bg-white py-1 shadow-sm"
            >
              {matches.length === 0 && (
                <li className="px-3 py-2 text-sm text-slate-500">No matches</li>
              )}
              {matches.map((person, i) => (
                <li
                  key={person.id}
                  role="option"
                  aria-selected={i === active}
                  ref={(el) => {
                    if (i === active) el?.scrollIntoView({ block: "nearest" });
                  }}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => onSelect(person)}
                  className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm ${
                    i === active ? "bg-slate-100" : ""
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {person.name}
                    </span>
                    <span className="block truncate text-xs text-slate-500">
                      {person.title}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-400">
                    {person.department}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
