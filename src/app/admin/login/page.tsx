"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInAdmin, verifyAdminSession } from "@/lib/supabase/admin-auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function AdminLoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    verifyAdminSession().then((res) => {
      if (!active) return;
      if (res.state === "admin") {
        router.replace("/admin");
      } else if (res.state === "forbidden") {
        router.replace("/403");
      }
    });
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const { session, error: signInErr } = await signInAdmin(email, password);
    setSubmitting(false);

    if (signInErr) {
      setError(signInErr);
      return;
    }

    if (session.state === "admin") {
      router.replace("/admin");
      return;
    }

    if (session.state === "forbidden") {
      router.replace("/403");
      return;
    }

    setError("Unable to verify session.");
  }

  return (
    <main className="w-full flex-1 bg-valiente-canvas text-valiente-signal">
      <div className="max-w-lg mx-auto px-4 sm:px-8 py-12 sm:py-[140px] space-y-8 sm:space-y-10">
        <div className="space-y-4 border-b border-valiente-signal pb-6">
          <span
            dir="ltr"
            data-testid="admin-login-wordmark"
            className="block font-brand-wordmark text-3xl sm:text-4xl leading-none text-valiente-signal"
          >
            BATCH
          </span>
          <p className="text-xs uppercase tracking-[0.08em] text-valiente-signal">
            Batch Control Room · RLS Protected
          </p>
          <h1 className="font-display text-4xl sm:text-6xl leading-[0.88] tracking-[-0.04em] uppercase text-valiente-signal">
            Admin Sign In
          </h1>
        </div>

        {!configured && (
          <div className="border border-valiente-signal p-4 text-xs text-valiente-signal leading-relaxed">
            Supabase is running with placeholder environment values. Connect the
            owner&apos;s Supabase project URL and anon key to enable live admin
            sign-in.
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="border-t border-valiente-signal pt-6 space-y-6"
        >
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs uppercase tracking-[0.06em] text-valiente-signal mb-2"
            >
              Owner Email
            </label>
            <input
              id="admin-email"
              type="email"
              inputMode="email"
              dir="ltr"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-base md:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs uppercase tracking-[0.06em] text-valiente-signal mb-2"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              dir="ltr"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-base md:text-sm"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs text-valiente-signal border-s-2 border-valiente-signal ps-3"
            >
              {error}
            </p>
          )}

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-4 pt-2">
            <button
              type="submit"
              disabled={submitting || !configured}
              className="w-full sm:w-auto min-h-[48px] px-7 py-3 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase tracking-[0.08em] disabled:opacity-50 cursor-pointer hover:opacity-85 transition-opacity"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>

            <Link
              href="/shop"
              className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center text-xs uppercase tracking-[0.06em] text-valiente-signal hover:underline underline-offset-4"
            >
              Back to Shop
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
