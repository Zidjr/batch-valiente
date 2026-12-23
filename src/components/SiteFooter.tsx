"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import { buildWhatsAppUrl, OWNER_WHATSAPP_DISPLAY } from "@/lib/contact";

export function SiteFooter() {
  const { locale } = useLocale();

  return (
    <footer className="w-full bg-valiente-canvas text-valiente-signal border-t border-valiente-signal">
      <div className="w-full px-4 sm:px-8 py-12 sm:py-20 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-8 sm:gap-10">
        <div className="space-y-3">
          <span
            dir="ltr"
            data-testid="footer-brand-wordmark"
            className="block font-brand-wordmark text-3xl sm:text-5xl leading-none text-valiente-signal"
          >
            BATCH
          </span>
          <p className="text-xs sm:text-sm text-valiente-signal max-w-md tracking-[0.02em] leading-relaxed">
            {pickText(COPY.footer.tagline, locale)}
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="w-full sm:w-auto flex flex-wrap items-center gap-x-5 gap-y-2 sm:gap-6 text-xs tracking-[0.06em] uppercase text-valiente-signal"
        >
          <Link
            href="/shop"
            className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:underline underline-offset-4"
          >
            {pickText(COPY.nav.shop, locale)}
          </Link>
          <Link
            href="/order"
            className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:underline underline-offset-4"
          >
            {pickText(COPY.nav.order, locale)}
          </Link>
          <Link
            href="/sizes"
            className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:underline underline-offset-4"
          >
            {pickText(COPY.nav.sizes, locale)}
          </Link>
          <Link
            href="/track"
            className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:underline underline-offset-4"
          >
            {pickText(COPY.nav.track, locale)}
          </Link>
          <Link
            href="/size-guide"
            className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:underline underline-offset-4"
          >
            {pickText(COPY.nav.sizeGuide, locale)}
          </Link>
          <Link
            href="/#contact"
            className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:underline underline-offset-4"
          >
            {pickText(COPY.nav.contact, locale)}
          </Link>
          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="footer-whatsapp-cta"
            className="w-full sm:w-auto min-h-[48px] sm:min-h-0 px-4 py-3 sm:px-3.5 sm:py-1.5 inline-flex items-center justify-center gap-1.5 border border-valiente-signal bg-valiente-signal text-valiente-canvas hover:opacity-85 transition-opacity"
          >
            <span>{locale === "ar" ? "واتساب ·" : "WHATSAPP ·"}</span>
            <span dir="ltr">{OWNER_WHATSAPP_DISPLAY}</span>
          </a>
        </nav>
      </div>
    </footer>
  );
}
