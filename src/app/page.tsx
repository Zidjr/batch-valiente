"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  SketchBoxIcon,
  SketchGroupIcon,
  SketchMessageIcon,
  SketchProofStampIcon,
  SketchUploadIcon,
} from "@/components/SketchIcons";
import { ValienteVideoHero } from "@/components/ValienteVideoHero";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { CURATED_GALLERY_BATCH_IMAGES } from "@/lib/images/slots";
import { COPY, pickText } from "@/lib/i18n/copy";
import { buildWhatsAppUrl, OWNER_WHATSAPP_DISPLAY } from "@/lib/contact";
import {
  fetchStorefrontExtras,
  sendContactMessage,
} from "@/lib/supabase/storefront";
import type { FaqItem, GalleryItem } from "@/types/database";

const STEP_ICONS = [
  SketchUploadIcon,
  SketchProofStampIcon,
  SketchGroupIcon,
  SketchBoxIcon,
];

export default function HomePage() {
  const { locale } = useLocale();
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [configured, setConfigured] = useState(false);

  const [openPolicyNum, setOpenPolicyNum] = useState<string>("01");
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [messageText, setMessageText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetchStorefrontExtras().then((res) => {
      if (!active) return;
      setConfigured(res.configured);
      setFaqs(res.faqs);
      setGallery(res.gallery);
      setWhatsappNumber(res.whatsappNumber);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    const result = await sendContactMessage(name, phone, messageText);
    setSubmitting(false);

    if (result.ok) {
      setName("");
      setPhone("");
      setMessageText("");
      setFeedback({
        type: "ok",
        text: pickText(COPY.contact.sentSuccess, locale),
      });
    } else {
      setFeedback({
        type: "err",
        text: result.error ?? pickText(COPY.contact.notConfigured, locale),
      });
    }
  }

  const waUrl = buildWhatsAppUrl(whatsappNumber);
  const waDisplay = whatsappNumber.trim() || OWNER_WHATSAPP_DISPLAY;

  return (
    <main className="w-full bg-valiente-canvas text-valiente-signal">
      {/* Full-bleed single-video hero */}
      <ValienteVideoHero />

      {/* How It Works — compact 2x2 grid on mobile, 4-col editorial on desktop */}
      <section
        id="how-it-works"
        className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-14 sm:py-24 lg:py-[140px]"
      >
        <h2 className="font-display text-4xl sm:text-7xl lg:text-8xl leading-[0.88] tracking-[-0.04em] uppercase text-valiente-signal mb-8 sm:mb-14">
          {pickText(COPY.howItWorks.heading, locale)}
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-8 lg:gap-10">
          {COPY.howItWorks.steps.map((step, idx) => {
            const Icon = STEP_ICONS[idx];
            return (
              <div
                key={step.num}
                className="border-t border-valiente-signal pt-4 sm:pt-6 flex flex-col gap-2.5 sm:gap-4"
              >
                <div className="flex items-center justify-between text-valiente-signal">
                  <span
                    dir="ltr"
                    className="text-[11px] sm:text-xs tracking-[0.06em] border border-valiente-signal px-2 py-0.5 sm:px-2.5 sm:py-1"
                  >
                    {step.num}
                  </span>
                  <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-valiente-signal" />
                </div>
                <h3 className="text-sm sm:text-xl tracking-[-0.02em] text-valiente-signal uppercase leading-tight">
                  {pickText(step.title, locale)}
                </h3>
                <p className="text-xs sm:text-sm tracking-[0.02em] text-valiente-signal leading-relaxed">
                  {pickText(step.body, locale)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Past Batches Gallery — midnight #0a0a0a frames around media */}
      <section
        id="gallery"
        className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-14 sm:py-24 lg:py-[140px] border-t border-valiente-signal space-y-8 sm:space-y-12"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6">
          <h2 className="font-display text-4xl sm:text-7xl lg:text-8xl leading-[0.88] tracking-[-0.04em] uppercase text-valiente-signal">
            {pickText(COPY.gallery.heading, locale)}
          </h2>
          <p className="text-xs sm:text-sm text-valiente-signal max-w-md tracking-[0.02em]">
            {pickText(COPY.gallery.bazaarCredit, locale)}
          </p>
        </div>

        {gallery.length === 0 ? (
          <div className="space-y-5 sm:space-y-6">
            <article
              data-testid="past-batch-entry"
              className="border-t border-valiente-signal pt-6 sm:pt-8 space-y-5 sm:space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <span className="text-[11px] sm:text-xs tracking-[0.06em] px-2.5 py-1 border border-valiente-signal text-valiente-signal self-start">
                  {pickText(COPY.gallery.mergedBatch.badge, locale)}
                </span>
                <h3 className="text-base sm:text-2xl tracking-[-0.02em] text-valiente-signal uppercase">
                  {pickText(COPY.gallery.mergedBatch.title, locale)}
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-6">
                {CURATED_GALLERY_BATCH_IMAGES.map((src, idx) => {
                  const altText =
                    COPY.gallery.mergedBatch.photoAlts[idx] ??
                    COPY.gallery.mergedBatch.title;
                  const isLeadMobile = idx === 0;
                  return (
                    <div
                      key={src}
                      data-testid={`gallery-slot-${idx + 1}`}
                      className={`bg-valiente-midnight p-1.5 sm:p-3 border border-valiente-signal ${
                        isLeadMobile ? "col-span-2 sm:col-span-1" : ""
                      }`}
                    >
                      <div
                        className={`relative w-full ${
                          isLeadMobile
                            ? "aspect-[16/10] sm:aspect-[4/5]"
                            : "aspect-[4/5]"
                        }`}
                      >
                        <Image
                          src={src}
                          alt={pickText(altText, locale)}
                          fill
                          unoptimized
                          className="object-cover object-top"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs sm:text-sm tracking-[0.02em] text-valiente-signal leading-relaxed max-w-3xl">
                {pickText(COPY.gallery.mergedBatch.caption, locale)}
              </p>
            </article>
            <p className="text-xs tracking-[0.04em] text-valiente-signal/80">
              {pickText(COPY.gallery.empty, locale)}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-8">
            {gallery.map((item, idx) => (
              <figure key={item.id} className="space-y-2.5 sm:space-y-3">
                <div className="bg-valiente-midnight p-1.5 sm:p-3 border border-valiente-signal">
                  <div className="relative w-full aspect-[4/5]">
                    <Image
                      src={
                        item.image_path ||
                        CURATED_GALLERY_BATCH_IMAGES[
                          idx % CURATED_GALLERY_BATCH_IMAGES.length
                        ]
                      }
                      alt={
                        locale === "ar"
                          ? item.caption_ar || item.caption_en
                          : item.caption_en
                      }
                      fill
                      unoptimized
                      className="object-cover object-top"
                    />
                  </div>
                </div>
                <figcaption className="text-xs tracking-[0.02em] text-valiente-signal leading-relaxed">
                  {locale === "ar"
                    ? item.caption_ar || item.caption_en
                    : item.caption_en}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* Delivery & Production Policy — expandable accordions on mobile, 2-col grid on desktop */}
      <section
        id="delivery-policy"
        className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-14 sm:py-24 lg:py-[140px] border-t border-valiente-signal space-y-8 sm:space-y-12"
      >
        <div className="space-y-4 sm:space-y-6">
          <h2 className="font-display text-4xl sm:text-7xl lg:text-8xl leading-[0.88] tracking-[-0.04em] uppercase text-valiente-signal">
            {pickText(COPY.deliveryPolicy.heading, locale)}
          </h2>
          <p className="text-xs sm:text-base text-valiente-signal border-s-2 border-valiente-signal ps-4">
            {pickText(COPY.deliveryPolicy.proofNote, locale)}
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-10 list-none p-0 m-0 border-b border-valiente-signal md:border-b-0">
          {COPY.deliveryPolicy.sections.map((section) => {
            const isOpen = openPolicyNum === section.num;
            return (
              <li
                key={section.num}
                className="border-t border-valiente-signal py-2 md:pt-6 md:pb-0 space-y-2 md:space-y-3"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpenPolicyNum((prev) =>
                      prev === section.num ? "" : section.num
                    )
                  }
                  className="md:hidden w-full min-h-[48px] py-2 flex items-center justify-between gap-3 text-start cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <span
                      dir="ltr"
                      className="text-xs tracking-[0.06em] px-2.5 py-1 border border-valiente-signal text-valiente-signal shrink-0"
                    >
                      {section.num}
                    </span>
                    <span className="text-base tracking-[-0.02em] text-valiente-signal uppercase">
                      {pickText(section.title, locale)}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-lg leading-none px-1 text-valiente-signal shrink-0"
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                <div className="hidden md:flex items-center gap-3">
                  <span
                    dir="ltr"
                    className="text-xs tracking-[0.06em] px-2.5 py-1 border border-valiente-signal text-valiente-signal"
                  >
                    {section.num}
                  </span>
                  <h3 className="text-xl tracking-[-0.02em] text-valiente-signal uppercase">
                    {pickText(section.title, locale)}
                  </h3>
                </div>

                <p
                  className={`text-xs sm:text-sm text-valiente-signal leading-relaxed tracking-[0.02em] pb-3 md:pb-0 ${
                    isOpen ? "block" : "hidden md:block"
                  }`}
                >
                  {pickText(section.body, locale)}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-14 sm:py-24 lg:py-[140px] border-t border-valiente-signal"
      >
        <h2 className="font-display text-4xl sm:text-7xl lg:text-8xl leading-[0.88] tracking-[-0.04em] uppercase text-valiente-signal mb-8 sm:mb-12">
          {pickText(COPY.faq.heading, locale)}
        </h2>

        {faqs.length === 0 ? (
          <div className="border-t border-valiente-signal pt-6">
            <p className="text-xs sm:text-sm text-valiente-signal">
              {pickText(COPY.faq.empty, locale)}
            </p>
          </div>
        ) : (
          <div className="border-b border-valiente-signal md:border-b-0 md:space-y-8">
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="border-t border-valiente-signal py-2 md:pt-6 md:pb-0 space-y-2"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenFaqId((prev) => (prev === faq.id ? null : faq.id))
                    }
                    className="md:hidden w-full min-h-[48px] py-2 flex items-center justify-between gap-3 text-start cursor-pointer"
                  >
                    <span className="text-sm tracking-[-0.02em] text-valiente-signal">
                      {locale === "ar" ? faq.question_ar : faq.question_en}
                    </span>
                    <span aria-hidden="true" className="text-lg shrink-0">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  <h3 className="hidden md:block text-lg tracking-[-0.02em] text-valiente-signal">
                    {locale === "ar" ? faq.question_ar : faq.question_en}
                  </h3>
                  <p
                    className={`text-xs sm:text-sm text-valiente-signal leading-relaxed pb-3 md:pb-0 ${
                      isOpen ? "block" : "hidden md:block"
                    }`}
                  >
                    {locale === "ar" ? faq.answer_ar : faq.answer_en}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Contact / Start Your Batch */}
      <section
        id="contact"
        className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-14 sm:py-24 lg:py-[140px] border-t border-valiente-signal"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-start">
          <div className="space-y-5 sm:space-y-6">
            <div className="flex items-center gap-3 sm:gap-4 text-valiente-signal">
              <SketchMessageIcon className="w-8 h-8 sm:w-10 sm:h-10 shrink-0" />
              <h2 className="font-display text-4xl sm:text-6xl leading-[0.88] tracking-[-0.04em] uppercase text-valiente-signal">
                {pickText(COPY.contact.heading, locale)}
              </h2>
            </div>

            <p className="text-sm sm:text-base text-valiente-signal leading-relaxed max-w-md">
              {pickText(COPY.contact.subtitle, locale)}
            </p>

            <div className="space-y-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="whatsapp-direct-cta"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-1.5 px-7 py-3.5 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs tracking-[0.08em] uppercase hover:opacity-85 transition-opacity"
              >
                <span>{pickText(COPY.contact.whatsappCta, locale)} ·</span>
                <span dir="ltr">{waDisplay}</span>
              </a>
              <p className="text-[11px] tracking-[0.04em] text-valiente-signal/85">
                {locale === "ar"
                  ? "راسل المالك مباشرة على واتساب — بدون نموذج"
                  : "Message the owner directly on WhatsApp — no form required"}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="border-t border-valiente-signal pt-6 space-y-5"
          >
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs tracking-[0.06em] uppercase text-valiente-signal mb-2"
              >
                {pickText(COPY.contact.nameLabel, locale)}
              </label>
              <input
                id="contact-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-base md:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="contact-phone"
                className="block text-xs tracking-[0.06em] uppercase text-valiente-signal mb-2"
              >
                {pickText(COPY.contact.phoneLabel, locale)}
              </label>
              <input
                id="contact-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-base md:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs tracking-[0.06em] uppercase text-valiente-signal mb-2"
              >
                {pickText(COPY.contact.messageLabel, locale)}
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-base md:text-sm"
              />
            </div>

            {!configured && (
              <p className="text-xs text-valiente-signal">
                {pickText(COPY.contact.notConfigured, locale)}
              </p>
            )}

            {feedback && (
              <p className="text-xs text-valiente-signal border-s-2 border-valiente-signal ps-3">
                {feedback.text}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !configured}
              className="w-full sm:w-auto min-h-[48px] px-7 py-3 border border-valiente-signal text-valiente-signal bg-transparent text-xs tracking-[0.08em] uppercase disabled:opacity-50 cursor-pointer hover:opacity-75 transition-opacity"
            >
              {submitting
                ? pickText(COPY.contact.sending, locale)
                : pickText(COPY.contact.submit, locale)}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
