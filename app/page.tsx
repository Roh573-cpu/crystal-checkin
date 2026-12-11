"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import RoleSwitcher from "@/components/RoleSwitcher";
import SeedButton from "@/components/SeedButton";
import { signIn, useSession } from "@/lib/session";

export default function LoginPage() {
  const router = useRouter();
  const { session, ready } = useSession();

  useEffect(() => {
    if (session)
      router.replace(session.role === "manager" ? "/manager" : "/employee");
  }, [session, router]);

  if (!ready || session) return null;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-4 py-10">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Crystal Group</h1>
        <p className="text-sm text-slate-500">
          Performance check-ins · choose who to sign in as
        </p>
      </div>
      <RoleSwitcher onSelect={(person) => signIn(person.id)} />
      <SeedButton />
    </main>
  );
}
