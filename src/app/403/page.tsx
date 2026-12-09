"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOutAdmin } from "@/lib/supabase/admin-auth";

export default function ForbiddenPage() {
  const router = useRouter();

  async function handleSignOut() {
    await signOutAdmin();
    router.replace("/admin/login");
  }

  return (
    <main className="w-full flex-1 bg-valiente-canvas text-valiente-signal">
      <div className="max-w-xl mx-auto px-4 sm:px-8 py-[100px] sm:py-[140px] space-y-6">
        <div className="border-t border-b border-valiente-signal py-8 space-y-5">
          <p className="text-xs uppercase tracking-[0.08em] text-valiente-signal">
            Access Denied
          </p>
          <h1 className="font-display text-4xl sm:text-6xl leading-[0.88] tracking-[-0.04em] uppercase text-valiente-signal">
            403 — Forbidden
          </h1>
          <p className="text-xs sm:text-sm text-valiente-signal leading-relaxed">
            This account does not have server-verified administrator
            privileges. Admin access is enforced by Supabase Auth and Postgres
            Row-Level Security.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-6 py-2.5 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase tracking-[0.08em] cursor-pointer hover:opacity-85 transition-opacity"
            >
              Sign Out
            </button>
            <Link
              href="/shop"
              className="px-6 py-2.5 border border-valiente-signal text-valiente-signal bg-transparent text-xs uppercase tracking-[0.08em] hover:opacity-75 transition-opacity"
            >
              Return to Shop
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
