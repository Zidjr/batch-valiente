"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ProductPhotoCarousel } from "@/components/ProductPhotoCarousel";
import { SketchRulerIcon } from "@/components/SketchIcons";
import { resolveProductGallery } from "@/lib/images/slots";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import { fetchProductBySlug } from "@/lib/supabase/storefront";
import type { PriceTier, Product, ProductVariant } from "@/types/database";

function ProductDetailContent() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug") ?? "";

  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [tiers, setTiers] = useState<PriceTier[]>([]);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [tiersOpen, setTiersOpen] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);

  useEffect(() => {
    let active = true;
    if (!slug) {
      Promise.resolve().then(() => {
        if (!active) return;
        setLoading(false);
      });
      return () => {
        active = false;
      };
    }

    fetchProductBySlug(slug).then((res) => {
      if (!active) return;
      setProduct(res.data.product);
      setVariants(res.data.variants);
      setTiers(res.data.tiers);
      if (res.data.variants.length > 0) {
        setSelectedVariantId(res.data.variants[0].id);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-24">
        <div className="border border-valiente-signal h-96" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-24 space-y-6">
        <p className="text-xl text-valiente-signal uppercase">
          {pickText(COPY.product.notFound, locale)}
        </p>
        <Link
          href="/shop"
          className="w-full sm:w-auto min-h-[48px] sm:min-h-0 inline-flex items-center justify-center px-6 py-3 sm:py-2.5 border border-valiente-signal text-valiente-signal text-xs uppercase tracking-[0.06em]"
        >
          {pickText(COPY.product.backToShop, locale)}
        </Link>
      </div>
    );
  }

  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) ?? null;
  const activePrice = selectedVariant
    ? (selectedVariant.price_egp ?? product.base_price_egp)
    : product.base_price_egp;
  const title = locale === "ar" ? product.name_ar : product.name_en;
  const description =
    locale === "ar" ? product.description_ar : product.description_en;
  const gallery = resolveProductGallery(product.slug, product.image_paths);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-16 lg:py-[140px] space-y-8 sm:space-y-12">
      <Link
        href="/shop"
        className="min-h-[44px] sm:min-h-0 inline-flex items-center px-5 py-2.5 sm:py-2 border border-valiente-signal text-valiente-signal text-xs uppercase tracking-[0.06em] hover:opacity-75 transition-opacity"
      >
        {pickText(COPY.product.backToShop, locale)}
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 items-start">
        <div className="space-y-6">
          <ProductPhotoCarousel
            images={gallery}
            alt={title}
            testIdPrefix="product-carousel"
            showThumbnails
          />
        </div>

        <div className="space-y-6 sm:space-y-8">
          <div className="space-y-3 border-b border-valiente-signal pb-5 sm:pb-6">
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl leading-[0.88] tracking-[-0.04em] uppercase text-valiente-signal">
              {title}
            </h1>
            {activePrice === null ? (
              <div className="space-y-2 pt-1">
                <span
                  data-testid="product-price-tbc"
                  className="inline-flex items-center px-4 py-1.5 border border-valiente-signal text-valiente-signal text-xs uppercase"
                >
                  {pickText(COPY.shop.priceTbc, locale)}
                </span>
                <p className="text-xs text-valiente-signal leading-relaxed">
                  {pickText(COPY.product.priceTbcBanner, locale)}
                </p>
              </div>
            ) : (
              <p className="text-2xl text-valiente-signal">
                {pickText(COPY.shop.currency, locale)} {activePrice}
              </p>
            )}
            {description && (
              <p className="text-xs sm:text-sm text-valiente-signal leading-relaxed pt-2">
                {description}
              </p>
            )}
          </div>

          {variants.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.06em] text-valiente-signal">
                {pickText(COPY.product.sizeLabel, locale)} /{" "}
                {pickText(COPY.product.variantsLabel, locale)}
              </p>
              <div className="flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const isSelected = variant.id === selectedVariantId;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`min-h-[44px] min-w-[44px] px-4 py-2 text-xs uppercase tracking-[0.06em] cursor-pointer transition-opacity ${
                        isSelected
                          ? "border-2 border-valiente-signal bg-valiente-signal text-valiente-canvas"
                          : "border border-valiente-signal/55 text-valiente-signal opacity-85 hover:opacity-100"
                      }`}
                    >
                      {variant.size} · {variant.colour}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Primary CTAs — full-width >= 48px on mobile */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
            {activePrice === null ? (
              <Link
                href="/#contact"
                data-testid="request-quote-cta"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase tracking-[0.06em] hover:opacity-85 transition-opacity"
              >
                {pickText(COPY.product.requestQuoteCta, locale)}
              </Link>
            ) : (
              <Link
                href={`/order?product=${encodeURIComponent(product.slug)}`}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase tracking-[0.06em] hover:opacity-85 transition-opacity"
              >
                {pickText(COPY.product.startBatchCta, locale)}
              </Link>
            )}
            <Link
              href="/size-guide"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 border border-valiente-signal text-valiente-signal text-xs uppercase tracking-[0.06em] hover:opacity-75 transition-opacity"
            >
              <SketchRulerIcon className="w-4 h-4" />
              {pickText(COPY.product.sizeGuideLink, locale)}
            </Link>
          </div>

          {/* Progressive disclosure accordions on mobile; always open on desktop */}
          <div className="border-y border-valiente-signal divide-y divide-valiente-signal">
            <div className="py-2 md:py-5 space-y-2 md:space-y-3">
              <button
                type="button"
                aria-expanded={tiersOpen}
                onClick={() => setTiersOpen((prev) => !prev)}
                className="md:hidden w-full min-h-[48px] flex items-center justify-between text-xs uppercase tracking-[0.06em] text-valiente-signal cursor-pointer"
              >
                <span>{pickText(COPY.product.tiersHeading, locale)}</span>
                <span aria-hidden="true" className="text-lg">
                  {tiersOpen ? "−" : "+"}
                </span>
              </button>
              <h2 className="hidden md:block text-xs uppercase tracking-[0.06em] text-valiente-signal">
                {pickText(COPY.product.tiersHeading, locale)}
              </h2>
              <div className={tiersOpen ? "block pb-3 md:pb-0" : "hidden md:block"}>
                {tiers.length === 0 ? (
                  <p className="text-xs text-valiente-signal">
                    {pickText(COPY.product.noTiers, locale)}
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs sm:text-sm text-valiente-signal">
                    {tiers.map((tier) => (
                      <li
                        key={tier.id}
                        className="flex justify-between border-b border-valiente-signal/35 pb-1.5"
                      >
                        <span>
                          {tier.min_qty}{" "}
                          {pickText(COPY.product.minQtyPrefix, locale)}
                        </span>
                        <span>
                          {pickText(COPY.shop.currency, locale)} {tier.price_egp}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="py-2 md:py-5 space-y-2 md:space-y-3">
              <button
                type="button"
                aria-expanded={policyOpen}
                onClick={() => setPolicyOpen((prev) => !prev)}
                className="md:hidden w-full min-h-[48px] flex items-center justify-between text-xs uppercase tracking-[0.06em] text-valiente-signal cursor-pointer"
              >
                <span>{pickText(COPY.product.policySummaryTitle, locale)}</span>
                <span aria-hidden="true" className="text-lg">
                  {policyOpen ? "−" : "+"}
                </span>
              </button>
              <h2 className="hidden md:block text-xs uppercase tracking-[0.06em] text-valiente-signal">
                {pickText(COPY.product.policySummaryTitle, locale)}
              </h2>
              <p
                className={`text-xs text-valiente-signal leading-relaxed pb-3 md:pb-0 ${
                  policyOpen ? "block" : "hidden md:block"
                }`}
              >
                {pickText(COPY.product.policySummaryBody, locale)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductPage() {
  return (
    <main className="w-full flex-1 bg-valiente-canvas text-valiente-signal">
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-24">
            <div className="border border-valiente-signal h-96" />
          </div>
        }
      >
        <ProductDetailContent />
      </Suspense>
    </main>
  );
}
