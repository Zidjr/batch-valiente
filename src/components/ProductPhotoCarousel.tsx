"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { isPlaceholderImagePath } from "@/lib/images/slots";
import { withBasePath } from "@/lib/basePath";

interface ProductPhotoCarouselProps {
  images: string[];
  alt: string;
  testIdPrefix?: string;
  showThumbnails?: boolean;
  compactMobile?: boolean;
}

export function ProductPhotoCarousel({
  images,
  alt,
  testIdPrefix,
  showThumbnails = false,
  compactMobile = false,
}: ProductPhotoCarouselProps) {
  const { locale } = useLocale();
  const safeImages =
    images.length > 0
      ? images.map(withBasePath)
      : [withBasePath("/images/products/default-garment.svg")];
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const skipScrollSyncUntilRef = useRef(0);

  const currentIdx = activeIndex < safeImages.length ? activeIndex : 0;
  const hasMultiple = safeImages.length > 1;
  const currentIsPlaceholder = isPlaceholderImagePath(
    safeImages[currentIdx] ?? ""
  );

  function goTo(nextIdx: number) {
    if (!hasMultiple) return;
    const wrapped = (nextIdx + safeImages.length) % safeImages.length;
    setActiveIndex(wrapped);
    skipScrollSyncUntilRef.current = Date.now() + 450;

    const el = trackRef.current;
    if (el && el.clientWidth > 0) {
      el.scrollTo({
        left: wrapped * el.clientWidth,
        behavior: "smooth",
      });
    }
  }

  function handleTrackScroll() {
    if (Date.now() < skipScrollSyncUntilRef.current) return;
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.max(0, Math.min(idx, safeImages.length - 1));
    if (clamped !== currentIdx) {
      setActiveIndex(clamped);
    }
  }

  return (
    <div className="space-y-2.5 sm:space-y-3 w-full">
      {/* Midnight #0a0a0a strictly as a frame around media */}
      <div
        className={`relative w-full aspect-[4/5] bg-valiente-midnight border border-valiente-signal overflow-hidden ${
          compactMobile ? "p-1.5 sm:p-3" : "p-2 sm:p-3"
        }`}
      >
        <div
          ref={trackRef}
          dir="ltr"
          onScroll={handleTrackScroll}
          data-testid={testIdPrefix ? `${testIdPrefix}-track` : undefined}
          className="flex w-full h-full overflow-x-auto snap-x snap-mandatory scroll-smooth touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {safeImages.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="relative w-full h-full shrink-0 snap-center snap-always"
            >
              <Image
                src={src}
                alt={`${alt} (${idx + 1}/${safeImages.length})`}
                fill
                unoptimized
                loading="eager"
                draggable={false}
                className={`object-cover select-none ${
                  isPlaceholderImagePath(src) ? "object-center" : "object-top"
                }`}
              />
            </div>
          ))}
        </div>

        {currentIsPlaceholder && (
          <span
            data-testid={
              testIdPrefix
                ? `${testIdPrefix}-placeholder-badge`
                : "product-placeholder-badge"
            }
            className={`absolute border border-valiente-signal bg-valiente-canvas uppercase tracking-[0.06em] text-valiente-signal pointer-events-none ${
              compactMobile
                ? "top-2 start-2 px-1.5 py-0.5 text-[9px] sm:top-4 sm:start-4 sm:px-2.5 sm:py-1 sm:text-[11px]"
                : "top-4 start-4 px-2.5 py-1 text-[11px]"
            }`}
          >
            {locale === "ar" ? "صورة تجريبية" : "PLACEHOLDER"}
          </span>
        )}

        {hasMultiple && (
          <>
            <span
              dir="ltr"
              data-testid={testIdPrefix ? `${testIdPrefix}-counter` : undefined}
              className={`absolute border border-valiente-signal bg-valiente-canvas uppercase text-valiente-signal pointer-events-none ${
                compactMobile
                  ? "top-2 end-2 px-1.5 py-0.5 text-[10px] sm:top-4 sm:end-4 sm:px-2.5 sm:py-1 sm:text-[11px]"
                  : "top-4 end-4 px-2.5 py-1 text-[11px]"
              }`}
            >
              {currentIdx + 1} / {safeImages.length}
            </span>

            <button
              type="button"
              aria-label="Previous photo"
              data-testid={testIdPrefix ? `${testIdPrefix}-prev` : undefined}
              onClick={() => goTo(currentIdx - 1)}
              className="hidden sm:inline-flex items-center justify-center absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 border border-valiente-signal bg-valiente-canvas text-valiente-signal hover:opacity-75 transition-opacity cursor-pointer"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                aria-hidden="true"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Next photo"
              data-testid={testIdPrefix ? `${testIdPrefix}-next` : undefined}
              onClick={() => goTo(currentIdx + 1)}
              className="hidden sm:inline-flex items-center justify-center absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 border border-valiente-signal bg-valiente-canvas text-valiente-signal hover:opacity-75 transition-opacity cursor-pointer"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                aria-hidden="true"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>

            <div
              className={`absolute left-1/2 -translate-x-1/2 flex items-center gap-1.5 border border-valiente-signal bg-valiente-canvas ${
                compactMobile
                  ? "bottom-2 px-2 py-1 sm:bottom-4 sm:px-2.5 sm:py-1.5"
                  : "bottom-4 px-2.5 py-1.5"
              }`}
            >
              {safeImages.map((src, idx) => (
                <button
                  key={`${src}-dot-${idx}`}
                  type="button"
                  aria-label={`Photo ${idx + 1}`}
                  aria-pressed={idx === currentIdx}
                  data-testid={
                    testIdPrefix ? `${testIdPrefix}-dot-${idx}` : undefined
                  }
                  onClick={() => goTo(idx)}
                  className={`w-2.5 h-2.5 border border-valiente-signal cursor-pointer transition-opacity ${
                    idx === currentIdx
                      ? "bg-valiente-signal"
                      : "bg-transparent opacity-60 hover:opacity-100"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {showThumbnails && hasMultiple && (
        <div
          data-testid="product-thumbnail-strip"
          className="flex flex-wrap gap-2"
        >
          {safeImages.map((imgSrc, idx) => (
            <button
              key={`${imgSrc}-thumb-${idx}`}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`${alt} ${idx + 1}`}
              className={`relative w-16 h-20 min-w-[44px] min-h-[44px] overflow-hidden cursor-pointer bg-valiente-midnight p-1 border transition-opacity ${
                idx === currentIdx
                  ? "border-valiente-signal opacity-100"
                  : "border-valiente-signal/40 opacity-65 hover:opacity-100"
              }`}
            >
              <div className="relative w-full h-full">
                <Image
                  src={imgSrc}
                  alt={`${alt} thumbnail ${idx + 1}`}
                  fill
                  unoptimized
                  className="object-cover object-top"
                />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
