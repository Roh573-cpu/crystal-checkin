"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { MANAGER, PEOPLE } from "@/lib/roster";
import type { Session, UserRole } from "@/types";

const STORAGE_KEY = "crystal-checkin:person-id";
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

const getSnapshot = (): string | null => localStorage.getItem(STORAGE_KEY);
const getServerSnapshot = (): undefined => undefined;

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function signIn(personId: string): void {
  localStorage.setItem(STORAGE_KEY, personId);
  notify();
}

export function signOut(): void {
  localStorage.removeItem(STORAGE_KEY);
  notify();
}

function toSession(personId: string | null | undefined): Session | null {
  const person = PEOPLE.find((p) => p.id === personId);
  return person
    ? { person, role: person.id === MANAGER.id ? "manager" : "employee" }
    : null;
}

export function useSession(): { session: Session | null; ready: boolean } {
  const personId = useSyncExternalStore<string | null | undefined>(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const session = useMemo(() => toSession(personId), [personId]);
  return { session, ready: personId !== undefined };
}

export function useRequireRole(role: UserRole): Session | null {
  const router = useRouter();
  const { session, ready } = useSession();
  const allowed = session?.role === role ? session : null;

  useEffect(() => {
    if (ready && !allowed) router.replace("/");
  }, [ready, allowed, router]);

  return allowed;
}
