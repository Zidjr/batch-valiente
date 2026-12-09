"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import { buildWhatsAppUrl, OWNER_WHATSAPP_DISPLAY } from "@/lib/contact";

export function SiteFooter() {
  const { locale } = useLocale();

  return (
    <footer className="w-full bg-valiente-canvas text-valiente-signal border-t border-valiente-signal">
      <div className="w-full px-4 sm:px-8 py-16 sm:py-20 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-10">
        <div className="space-y-3">
          <span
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
          className="flex flex-wrap items-center gap-6 text-xs tracking-[0.06em] uppercase text-valiente-signal"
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
          <Link
            href="/#contact"
            className="hover:underline underline-offset-4"
          >
            {pickText(COPY.nav.contact, locale)}
          </Link>
          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="footer-whatsapp-cta"
            className="px-3.5 py-1.5 border border-valiente-signal bg-valiente-signal text-valiente-canvas hover:opacity-85 transition-opacity"
          >
            {locale === "ar"
              ? `واتساب · ${OWNER_WHATSAPP_DISPLAY}`
              : `WHATSAPP · ${OWNER_WHATSAPP_DISPLAY}`}
          </a>
        </nav>
      </div>
    </footer>
  );
}
