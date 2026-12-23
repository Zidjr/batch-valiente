"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import { BASE_PATH } from "@/lib/basePath";

function normalizeRoute(pathname: string | null): string {
  if (!pathname) return "/";
  let clean = pathname;
  if (clean === BASE_PATH) {
    clean = "/";
  } else if (clean.startsWith(`${BASE_PATH}/`)) {
    clean = clean.slice(BASE_PATH.length);
  }
  if (clean.length > 1 && clean.endsWith("/")) {
    clean = clean.slice(0, -1);
  }
  return clean || "/";
}

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5.5 9.5V20h13V9.5" />
    </svg>
  );
}

function ShopIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M6 8h12l1 12H5L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

function OrderIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="4" width="16" height="16" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

function SizesIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 7h16M4 12h16M4 17h10" />
    </svg>
  );
}

function TrackIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 8l8-4 8 4v8l-8 4-8-4V8Z" />
      <path d="M4 8l8 4 8-4M12 12v8" />
    </svg>
  );
}

const TABS = [
  { href: "/", match: (p: string) => p === "/", label: COPY.nav.home, Icon: HomeIcon },
  {
    href: "/shop",
    match: (p: string) => p === "/shop" || p.startsWith("/product"),
    label: COPY.nav.shop,
    Icon: ShopIcon,
  },
  {
    href: "/order",
    match: (p: string) => p === "/order",
    label: COPY.nav.mobileOrder,
    Icon: OrderIcon,
  },
  {
    href: "/sizes",
    match: (p: string) => p === "/sizes",
    label: COPY.nav.mobileSizes,
    Icon: SizesIcon,
  },
  {
    href: "/track",
    match: (p: string) => p === "/track" || p === "/checkout",
    label: COPY.nav.track,
    Icon: TrackIcon,
  },
] as const;

export function MobileBottomNav() {
  const { locale } = useLocale();
  const pathname = normalizeRoute(usePathname());

  return (
    <nav
      aria-label="Mobile tab bar"
      data-testid="mobile-bottom-nav"
      className="md:hidden print-hidden fixed bottom-0 inset-x-0 z-40 bg-valiente-canvas border-t border-valiente-signal pb-[env(safe-area-inset-bottom)] ps-[env(safe-area-inset-left)] pe-[env(safe-area-inset-right)]"
    >
      <div className="grid grid-cols-5 h-16">
        {TABS.map(({ href, match, label, Icon }) => {
          const active = match(pathname);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              data-testid={`bottom-tab-${href === "/" ? "home" : href.slice(1)}`}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 px-1 transition-colors border-e border-valiente-signal/20 last:border-e-0 ${
                active
                  ? "bg-valiente-signal text-valiente-canvas"
                  : "bg-valiente-canvas text-valiente-signal active:bg-valiente-signal/10"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-[10px] leading-none tracking-[0.04em] truncate max-w-full">
                {pickText(label, locale)}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
