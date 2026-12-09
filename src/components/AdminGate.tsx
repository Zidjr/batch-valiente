"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  signOutAdmin,
  verifyAdminSession,
  type AdminSessionResult,
} from "@/lib/supabase/admin-auth";

interface AdminContextValue {
  email: string;
  userId: string;
  onSignOut: () => Promise<void>;
}

export function AdminGate({
  children,
}: {
  children: (ctx: AdminContextValue) => React.ReactNode;
}) {
  const router = useRouter();
  const [session, setSession] = useState<AdminSessionResult | null>(null);

  useEffect(() => {
    let active = true;
    verifyAdminSession().then((res) => {
      if (!active) return;
      if (res.state === "unauthenticated" || res.state === "unconfigured") {
        router.replace("/admin/login");
        return;
      }
      if (res.state === "forbidden") {
        router.replace("/403");
        return;
      }
      setSession(res);
    });
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSignOut() {
    await signOutAdmin();
    router.replace("/admin/login");
  }

  if (!session || session.state !== "admin" || !session.userId) {
    return (
      <main className="w-full flex-1 bg-valiente-canvas text-valiente-signal">
        <div className="max-w-3xl mx-auto px-4 sm:px-8 py-24">
          <div className="border-t border-b border-valiente-signal py-10 text-center">
            <p className="text-xs uppercase tracking-[0.08em] text-valiente-signal">
              Verifying server-enforced admin session...
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <>
      {children({
        email: session.email ?? "owner",
        userId: session.userId,
        onSignOut: handleSignOut,
      })}
    </>
  );
}
