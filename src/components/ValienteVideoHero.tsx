"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";

const HERO_VIDEO_SRC = "/videos/first-drop.mp4";
const HERO_POSTER_SRC = "/images/gallery/batch-01.jpg";

export function ValienteVideoHero() {
  const { locale } = useLocale();
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    void video.play().catch(() => {});
  }, []);

  function handlePlayCircleClick() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }

  return (
    <section
      aria-label="Hero showcase"
      className="relative w-full min-h-[84vh] sm:min-h-[90vh] bg-valiente-midnight border-b border-valiente-signal flex flex-col justify-between overflow-hidden"
    >
      {/* Full-bleed midnight-framed single video canvas */}
      <div className="absolute inset-0 bg-valiente-midnight">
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
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-valiente-midnight/55 via-valiente-midnight/45 to-valiente-midnight/65 pointer-events-none"
        />
      </div>

      {/* Top micro metadata strip */}
      <div className="relative z-10 w-full px-4 sm:px-8 pt-6 flex flex-wrap items-center justify-between gap-4 text-[11px] sm:text-xs tracking-[0.06em] text-valiente-signal">
        <span>{pickText(COPY.hero.eyebrow, locale)}</span>
        <span>
          {locale === "ar"
            ? "الإصدار الأول — NOWHERE CLUB"
            : "DROP 0.1 — NOWHERE CLUB"}
        </span>
      </div>

      {/* Center hero statement (Inter 128-245px weight 400) + 64px outlined play/pause circle */}
      <div className="relative z-10 w-full px-4 sm:px-8 py-12 flex flex-col items-center justify-center text-center gap-8 sm:gap-10">
        <h1 className="font-hero-statement text-valiente-signal text-[clamp(4.5rem,15vw,15.3125rem)] select-none">
          {pickText(COPY.hero.headline, locale)}
        </h1>

        <button
          type="button"
          data-testid="valiente-hero-play"
          onClick={handlePlayCircleClick}
          aria-label={isPlaying ? "Pause hero video" : "Play hero video"}
          className="valiente-play-circle w-16 h-16 border border-valiente-signal text-valiente-signal bg-transparent inline-flex items-center justify-center cursor-pointer hover:opacity-75 transition-opacity"
        >
          {isPlaying ? (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <line x1="8" y1="5" x2="8" y2="19" />
              <line x1="16" y1="5" x2="16" y2="19" />
            </svg>
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <polygon points="8,5 20,12 8,19" />
            </svg>
          )}
        </button>

        <p className="font-hero-statement text-xs sm:text-sm tracking-[0.04em] leading-relaxed text-valiente-signal max-w-xl">
          {pickText(COPY.hero.subhead, locale)}
        </p>
      </div>

      {/* Bottom drop label + sharp CTA */}
      <div className="relative z-10 w-full border-t border-valiente-signal px-4 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs tracking-[0.04em] text-valiente-signal bg-valiente-midnight/90">
        <span className="text-[11px] tracking-[0.06em]">
          {locale === "ar" ? "الإصدار 0.1 · 09.4S" : "DROP 0.1 · 09.4S"}
        </span>

        <Link
          href="/shop"
          className="inline-flex items-center justify-center px-6 py-2.5 border border-valiente-signal text-valiente-signal bg-transparent text-xs tracking-[0.08em] hover:opacity-75 transition-opacity self-start sm:self-auto"
        >
          {pickText(COPY.hero.cta, locale)}
        </Link>
      </div>
    </section>
  );
}
