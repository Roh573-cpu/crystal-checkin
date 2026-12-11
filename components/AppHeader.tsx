import type { Session } from "@/types";

interface AppHeaderProps {
  session: Session;
  onSwitch: () => void;
}

export default function AppHeader({ session, onSwitch }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-12 max-w-5xl items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold tracking-tight">Crystal Group</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-500">Check-ins</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="max-w-[9rem] text-right leading-tight">
            <p className="truncate text-sm font-medium">
              {session.person.name}
            </p>
            <p className="text-xs capitalize text-slate-500">{session.role}</p>
          </div>
          <button
            type="button"
            onClick={onSwitch}
            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Switch user
          </button>
        </div>
      </div>
    </header>
  );
}
