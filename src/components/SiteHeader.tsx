"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import { buildWhatsAppUrl, OWNER_WHATSAPP_DISPLAY } from "@/lib/contact";

export function SiteHeader() {
  const { locale, toggleLocale } = useLocale();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pushedHistoryRef = useRef(false);

  const closeDrawer = useCallback((fromPopState = false) => {
    setDrawerOpen(false);
    if (!fromPopState && pushedHistoryRef.current) {
      pushedHistoryRef.current = false;
      if (typeof window !== "undefined" && window.history.state?.batchOverlay === "mobile-menu") {
        window.history.back();
      }
    } else if (fromPopState) {
      pushedHistoryRef.current = false;
    }
  }, []);

  const openDrawer = useCallback(() => {
    setDrawerOpen(true);
    if (typeof window !== "undefined") {
      window.history.pushState({ batchOverlay: "mobile-menu" }, "");
      pushedHistoryRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflowY = document.documentElement.style.overflowY;
    document.documentElement.style.overflowY = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeDrawer(false);
      }
    };
    const onPopState = () => {
      closeDrawer(true);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.documentElement.style.overflowY = prevOverflowY;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", onPopState);
    };
  }, [drawerOpen, closeDrawer]);

  const drawerLinks = [
    { href: "/size-guide", label: COPY.nav.sizeGuide },
    { href: "/checkout", label: COPY.nav.checkout },
    { href: "/#how-it-works", label: COPY.nav.howItWorks },
    { href: "/#gallery", label: COPY.nav.gallery },
    { href: "/#delivery-policy", label: COPY.nav.deliveryPolicy },
    { href: "/#faq", label: COPY.nav.faq },
    { href: "/#contact", label: COPY.nav.contact },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 md:static w-full bg-valiente-canvas border-b border-valiente-signal pt-[env(safe-area-inset-top)] md:pt-0 ps-[env(safe-area-inset-left)] pe-[env(safe-area-inset-right)]">
        {/* Slim 56px mobile top bar; preserves desktop editorial header >= 768px */}
        <div className="w-full h-14 md:h-auto px-4 sm:px-8 md:py-4 flex items-center justify-between gap-3 md:gap-4">
          <Link
            href="/"
            className="inline-flex items-center min-h-[44px] md:min-h-0 text-valiente-signal shrink-0 hover:opacity-75 transition-opacity"
          >
            <span
              dir="ltr"
              data-testid="header-brand-wordmark"
              className="font-brand-wordmark text-2xl sm:text-3xl leading-none"
            >
              BATCH
            </span>
          </Link>

          <div className="flex items-center gap-2 md:gap-6">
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
              className="min-h-[44px] min-w-[44px] px-3 md:min-h-0 md:min-w-0 md:px-3.5 md:py-1.5 inline-flex items-center justify-center border border-valiente-signal text-valiente-signal bg-transparent text-xs tracking-[0.06em] uppercase cursor-pointer hover:opacity-75 transition-opacity shrink-0"
            >
              {pickText(COPY.nav.toggleLabel, locale)}
            </button>

            <button
              type="button"
              data-testid="mobile-menu-trigger"
              aria-label={pickText(COPY.nav.menu, locale)}
              aria-expanded={drawerOpen}
              aria-controls="mobile-menu-drawer"
              onClick={openDrawer}
              className="md:hidden min-h-[44px] min-w-[44px] px-3 inline-flex items-center justify-center gap-1.5 border border-valiente-signal text-valiente-signal bg-transparent text-xs tracking-[0.06em] uppercase cursor-pointer shrink-0"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="square"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
              <span>{pickText(COPY.nav.menu, locale)}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-in Menu Drawer (100dvh, >= 48px tap rows, Back-button dismissal) */}
      {drawerOpen && (
        <div
          id="mobile-menu-drawer"
          data-testid="mobile-menu-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={pickText(COPY.nav.menu, locale)}
          className="md:hidden fixed inset-0 z-50 valiente-drawer-height flex"
        >
          <button
            type="button"
            aria-label={pickText(COPY.nav.closeMenu, locale)}
            onClick={() => closeDrawer(false)}
            className="flex-1 bg-valiente-midnight/55 cursor-pointer"
          />

          <div className="w-[min(86vw,340px)] h-full bg-valiente-canvas text-valiente-signal border-s border-valiente-signal flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pe-[env(safe-area-inset-right)]">
            <div className="h-14 px-4 border-b border-valiente-signal flex items-center justify-between gap-3 shrink-0">
              <span
                dir="ltr"
                className="font-brand-wordmark text-2xl leading-none text-valiente-signal"
              >
                BATCH
              </span>
              <button
                type="button"
                data-testid="mobile-menu-close"
                aria-label={pickText(COPY.nav.closeMenu, locale)}
                onClick={() => closeDrawer(false)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-valiente-signal text-valiente-signal text-lg leading-none cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
              <p className="text-[11px] tracking-[0.08em] text-valiente-signal/70 pb-1">
                {pickText(COPY.nav.moreSection, locale)}
              </p>
              <nav aria-label="Mobile menu links" className="flex flex-col divide-y divide-valiente-signal/25 border-y border-valiente-signal">
                {drawerLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => closeDrawer(false)}
                    className="min-h-[48px] py-3 flex items-center justify-between text-xs tracking-[0.06em] uppercase text-valiente-signal active:bg-valiente-signal/10"
                  >
                    <span>{pickText(item.label, locale)}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className="p-4 border-t border-valiente-signal shrink-0">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => closeDrawer(false)}
                className="w-full min-h-[48px] px-4 py-3 inline-flex items-center justify-center gap-2 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs tracking-[0.06em] uppercase"
              >
                <span>{pickText(COPY.contact.whatsappCta, locale)}</span>
                <span dir="ltr">{OWNER_WHATSAPP_DISPLAY}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
