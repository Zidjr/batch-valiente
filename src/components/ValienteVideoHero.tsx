"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import { PAST_BATCHES_VIDEO_SLOTS } from "@/lib/videos/slots";

export function ValienteVideoHero() {
  const { locale } = useLocale();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const slots = PAST_BATCHES_VIDEO_SLOTS;
  const activeSlot = slots[activeIndex] ?? slots[0];
  const hasLiveVideo = Boolean(activeSlot?.available && activeSlot?.videoSrc);

  function handlePlayCircleClick() {
    if (hasLiveVideo && videoRef.current) {
      if (videoRef.current.paused) {
        void videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
      return;
    }
    setActiveIndex((prev) => (prev + 1) % slots.length);
  }

  return (
    <section
      aria-label="Hero showcase"
      className="relative w-full min-h-[84vh] sm:min-h-[90vh] bg-valiente-midnight border-b border-valiente-signal flex flex-col justify-between overflow-hidden"
    >
      {/* Full-bleed midnight-framed media canvas */}
      <div className="absolute inset-0 bg-valiente-midnight">
        {hasLiveVideo && activeSlot.videoSrc ? (
          <video
            ref={videoRef}
            key={activeSlot.videoSrc}
            src={activeSlot.videoSrc}
            poster={activeSlot.posterSrc}
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover opacity-50"
          />
        ) : (
          <Image
            src={activeSlot.posterSrc}
            alt={locale === "ar" ? activeSlot.titleAr : activeSlot.titleEn}
            fill
            unoptimized
            priority
            className="object-cover object-center opacity-40"
          />
        )}
      </div>

      {/* Top micro metadata strip */}
      <div className="relative z-10 w-full px-4 sm:px-8 pt-6 flex flex-wrap items-center justify-between gap-4 text-[11px] sm:text-xs tracking-[0.06em] text-valiente-signal">
        <span>{pickText(COPY.hero.eyebrow, locale)}</span>
        <span data-testid="hero-reel-status">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(slots.length).padStart(2, "0")} —{" "}
          {locale === "ar" ? activeSlot.titleAr : activeSlot.titleEn} (
          {activeSlot.durationLabel})
        </span>
      </div>

      {/* Center hero statement (Inter 128-245px weight 400) + 64px outlined play circle */}
      <div className="relative z-10 w-full px-4 sm:px-8 py-12 flex flex-col items-center justify-center text-center gap-8 sm:gap-10">
        <h1 className="font-hero-statement text-valiente-signal text-[clamp(4.5rem,15vw,15.3125rem)] select-none">
          {pickText(COPY.hero.headline, locale)}
        </h1>

        <button
          type="button"
          data-testid="valiente-hero-play"
          onClick={handlePlayCircleClick}
          aria-label={
            hasLiveVideo
              ? isPlaying
                ? "Pause hero reel"
                : "Play hero reel"
              : "Cycle lookbook reel slot"
          }
          className="valiente-play-circle w-16 h-16 border border-valiente-signal text-valiente-signal bg-transparent inline-flex items-center justify-center cursor-pointer hover:opacity-75 transition-opacity"
        >
          {hasLiveVideo && isPlaying ? (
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

      {/* Bottom reel slot bar + sharp CTA */}
      <div className="relative z-10 w-full border-t border-valiente-signal px-4 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs tracking-[0.04em] text-valiente-signal bg-valiente-midnight/90">
        <div className="flex flex-wrap items-center gap-2">
          {slots.map((slot, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setIsPlaying(true);
                }}
                className={`px-2.5 py-1 border text-[11px] tracking-[0.06em] cursor-pointer transition-opacity ${
                  active
                    ? "border-valiente-signal text-valiente-signal underline underline-offset-4"
                    : "border-valiente-signal/50 text-valiente-signal hover:border-valiente-signal"
                }`}
              >
                {String(idx + 1).padStart(2, "0")}
              </button>
            );
          })}
          <span className="ms-1 text-[11px] opacity-90">
            {hasLiveVideo
              ? locale === "ar"
                ? "فيديو مباشر · 9:16"
                : "LIVE REEL · 9:16"
              : locale === "ar"
                ? `حجز فيديو ${activeSlot.filename} جاهز`
                : `VIDEO SLOT READY · ${activeSlot.filename}`}
          </span>
        </div>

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
