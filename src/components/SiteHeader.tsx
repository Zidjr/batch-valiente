"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";

export function SiteHeader() {
  const { locale, toggleLocale } = useLocale();

  return (
    <header className="w-full bg-valiente-canvas border-b border-valiente-signal">
      {/* Corner-pinned editorial navigation */}
      <div className="w-full px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center text-valiente-signal shrink-0 hover:opacity-75 transition-opacity"
        >
          <span
            data-testid="header-brand-wordmark"
            className="font-brand-wordmark text-2xl sm:text-3xl leading-none"
          >
            BATCH
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-xs tracking-[0.06em] uppercase text-valiente-signal"
          >
            <Link href="/shop" className="hover:underline underline-offset-4">
              {pickText(COPY.nav.shop, locale)}
            </Link>
            <Link href="/order" className="hover:underline underline-offset-4">
              {pickText(COPY.nav.order, locale)}
            </Link>
            <Link href="/sizes" className="hover:underline underline-offset-4">
              {pickText(COPY.nav.sizes, locale)}
            </Link>
            <Link href="/track" className="hover:underline underline-offset-4">
              {pickText(COPY.nav.track, locale)}
            </Link>
            <Link
              href="/size-guide"
              className="hover:underline underline-offset-4"
            >
              {pickText(COPY.nav.sizeGuide, locale)}
            </Link>
          </nav>

          <button
            type="button"
            data-testid="lang-toggle"
            onClick={toggleLocale}
            className="px-3.5 py-1.5 border border-valiente-signal text-valiente-signal bg-transparent text-xs tracking-[0.06em] uppercase cursor-pointer hover:opacity-75 transition-opacity shrink-0"
          >
            {pickText(COPY.nav.toggleLabel, locale)}
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden px-4 pb-3 flex flex-wrap items-center gap-2"
      >
        <Link
          href="/shop"
          className="text-[11px] tracking-[0.04em] uppercase px-2.5 py-1 border border-valiente-signal text-valiente-signal"
        >
          {pickText(COPY.nav.shop, locale)}
        </Link>
        <Link
          href="/order"
          className="text-[11px] tracking-[0.04em] uppercase px-2.5 py-1 border border-valiente-signal text-valiente-signal"
        >
          {pickText(COPY.nav.order, locale)}
        </Link>
        <Link
          href="/sizes"
          className="text-[11px] tracking-[0.04em] uppercase px-2.5 py-1 border border-valiente-signal text-valiente-signal"
        >
          {pickText(COPY.nav.sizes, locale)}
        </Link>
        <Link
          href="/track"
          className="text-[11px] tracking-[0.04em] uppercase px-2.5 py-1 border border-valiente-signal text-valiente-signal"
        >
          {pickText(COPY.nav.track, locale)}
        </Link>
        <Link
          href="/size-guide"
          className="text-[11px] tracking-[0.04em] uppercase px-2.5 py-1 border border-valiente-signal text-valiente-signal"
        >
          {pickText(COPY.nav.sizeGuide, locale)}
        </Link>
      </nav>
    </header>
  );
}
