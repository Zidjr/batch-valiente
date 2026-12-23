"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import { withBasePath } from "@/lib/basePath";

const HERO_VIDEO_SRC = withBasePath("/videos/first-drop.mp4");
const HERO_POSTER_SRC = withBasePath("/videos/first-drop-poster.jpg");

export function ValienteVideoHero() {
  const { locale } = useLocale();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const ensurePlaying = () => {
      video.muted = true;
      if (video.paused) {
        void video.play().catch(() => {});
      }
    };

    ensurePlaying();
    video.addEventListener("canplay", ensurePlaying);
    return () => {
      video.removeEventListener("canplay", ensurePlaying);
    };
  }, []);

  return (
    <section
      aria-label="Hero showcase"
      className="relative w-full valiente-hero-height bg-valiente-midnight border-b border-valiente-signal flex flex-col justify-between overflow-hidden"
    >
      {/* Full-bleed LCP poster base + single autoplaying video canvas (active center band scaled to eliminate baked-in letterbox bars) */}
      <div className="absolute inset-0 bg-valiente-midnight overflow-hidden">
        <Image
          src={HERO_POSTER_SRC}
          alt=""
          width={720}
          height={1280}
          unoptimized
          priority
          fetchPriority="high"
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[322%] max-w-none object-cover object-center pointer-events-none"
        />
        <video
          ref={videoRef}
          data-testid="valiente-hero-video"
          src={HERO_VIDEO_SRC}
          poster={HERO_POSTER_SRC}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          controls={false}
          disablePictureInPicture
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[322%] max-w-none object-cover object-center pointer-events-none"
        />
        <div
          aria-hidden="true"
          data-testid="valiente-hero-scrim"
          className="absolute inset-0 bg-valiente-midnight/50 pointer-events-none"
        />
      </div>

      {/* Top micro metadata strip */}
      <div className="relative z-10 w-full px-4 sm:px-8 pt-4 sm:pt-6 flex flex-wrap items-center justify-between gap-2 sm:gap-4 text-[11px] sm:text-xs tracking-[0.06em] text-valiente-signal">
        <span>{pickText(COPY.hero.eyebrow, locale)}</span>
        <span>
          {locale === "ar"
            ? "الإصدار الأول — NOWHERE CLUB"
            : "DROP 0.1 — NOWHERE CLUB"}
        </span>
      </div>

      {/* Center brand wordmark (Obviously Normal Black) + white Inter statement (no box, no play button) */}
      <div className="relative z-10 w-full px-4 sm:px-8 py-8 sm:py-12 flex flex-col items-center justify-center text-center gap-4 sm:gap-8">
        <h1
          dir="ltr"
          data-testid="hero-brand-wordmark"
          className="font-brand-wordmark text-valiente-signal text-[clamp(4.25rem,18vw,14rem)] select-none"
        >
          {pickText(COPY.hero.headline, locale)}
        </h1>

        <p
          data-testid="hero-statement"
          className="font-hero-statement text-sm sm:text-xl md:text-2xl tracking-[-0.02em] leading-[1.25] sm:leading-[1.2] text-white bg-transparent max-w-3xl"
        >
          {pickText(COPY.hero.subhead, locale)}
        </p>
      </div>

      {/* Bottom drop label + sharp CTA */}
      <div className="relative z-10 w-full border-t border-valiente-signal px-4 sm:px-8 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 text-xs tracking-[0.04em] text-valiente-signal bg-valiente-midnight/90">
        <span dir="ltr" className="text-[11px] tracking-[0.06em]">
          {locale === "ar" ? "الإصدار 0.1 · 09.4S" : "DROP 0.1 · 09.4S"}
        </span>

        <Link
          href="/shop"
          className="w-full sm:w-auto min-h-[48px] sm:min-h-0 inline-flex items-center justify-center px-6 py-3 sm:py-2.5 border border-valiente-signal text-valiente-signal bg-transparent text-xs tracking-[0.08em] hover:opacity-75 transition-opacity sm:self-auto"
        >
          {pickText(COPY.hero.cta, locale)}
        </Link>
      </div>
    </section>
  );
}
