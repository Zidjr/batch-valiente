"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ProductPhotoCarousel } from "@/components/ProductPhotoCarousel";
import { SketchHoodieIcon } from "@/components/SketchIcons";
import {
  CURATED_PRODUCT_GALLERIES,
  resolveProductGallery,
} from "@/lib/images/slots";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import { fetchPublishedProducts } from "@/lib/supabase/storefront";
import type { Product } from "@/types/database";

export default function ShopPage() {
  const { locale } = useLocale();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublishedProducts().then((res) => {
      if (!active) return;
      setProducts(res.data);
      setError(res.error);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="w-full flex-1 bg-valiente-canvas text-valiente-signal">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-[120px] sm:py-[160px] space-y-16">
        <div className="border-b border-valiente-signal pb-10 space-y-4">
          <h1 className="font-display text-6xl sm:text-8xl leading-[0.86] tracking-[-0.045em] uppercase text-valiente-signal">
            {pickText(COPY.shop.heading, locale)}
          </h1>
          <p className="text-xs sm:text-sm tracking-[0.04em] text-valiente-signal">
            {pickText(COPY.shop.subtitle, locale)}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="border border-valiente-signal aspect-[4/5]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="border border-valiente-signal p-6">
            <p className="text-sm text-valiente-signal">{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="space-y-14">
            <div className="border border-valiente-signal p-8 sm:p-10 text-center space-y-4">
              <div className="flex justify-center text-valiente-signal">
                <SketchHoodieIcon className="w-10 h-10" />
              </div>
              <h2 className="text-2xl tracking-[-0.02em] text-valiente-signal uppercase">
                {pickText(COPY.shop.emptyTitle, locale)}
              </h2>
              <p className="text-xs sm:text-sm text-valiente-signal max-w-lg mx-auto">
                {pickText(COPY.shop.emptyBody, locale)}
              </p>
              <p className="text-xs text-valiente-signal/80 max-w-lg mx-auto">
                {pickText(COPY.shop.slotsPreviewNote, locale)}
              </p>
            </div>

            <div className="space-y-8">
              <h2 className="text-sm uppercase tracking-[0.06em] text-valiente-signal">
                {pickText(COPY.shop.slotsPreviewHeading, locale)}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
                {Object.entries(CURATED_PRODUCT_GALLERIES).map(([slug, imgs]) => (
                  <article
                    key={slug}
                    data-testid={`product-slot-${slug}`}
                    className="flex flex-col justify-between gap-4 border-b border-valiente-signal pb-6"
                  >
                    <ProductPhotoCarousel
                      images={imgs}
                      alt={slug}
                      testIdPrefix={`carousel-${slug}`}
                    />
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-valiente-signal truncate">
                        {slug} · {imgs.length}{" "}
                        {imgs.length === 1 ? "photo" : "photos"}
                      </span>
                      <span className="shrink-0 text-xs uppercase px-3 py-1 border border-valiente-signal text-valiente-signal">
                        {pickText(COPY.shop.priceTbc, locale)}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {products.map((product) => {
              const title =
                locale === "ar" ? product.name_ar : product.name_en;
              const gallery = resolveProductGallery(
                product.slug,
                product.image_paths
              );

              return (
                <article
                  key={product.id}
                  data-testid={`product-card-${product.slug}`}
                  className="flex flex-col justify-between gap-5 border-b border-valiente-signal pb-6"
                >
                  <ProductPhotoCarousel
                    images={gallery}
                    alt={title}
                    testIdPrefix={`carousel-${product.slug}`}
                  />

                  <div className="flex flex-col gap-4 flex-1 justify-between">
                    <div className="space-y-2">
                      <h2 className="text-xl tracking-[-0.02em] text-valiente-signal uppercase leading-tight">
                        {title}
                      </h2>
                      <div className="flex items-baseline gap-3">
                        {product.base_price_egp === null ? (
                          <span
                            data-testid={`price-tbc-${product.slug}`}
                            className="inline-flex items-center px-3 py-1 border border-valiente-signal text-valiente-signal text-xs uppercase"
                          >
                            {pickText(COPY.shop.priceTbc, locale)}
                          </span>
                        ) : (
                          <>
                            <span className="text-lg text-valiente-signal">
                              {pickText(COPY.shop.currency, locale)}{" "}
                              {product.base_price_egp}
                            </span>
                            {product.compare_at_price_egp && (
                              <span className="text-xs text-valiente-signal/65 line-through">
                                {pickText(COPY.shop.was, locale)}{" "}
                                {pickText(COPY.shop.currency, locale)}{" "}
                                {product.compare_at_price_egp}
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <Link
                      href={`/product?slug=${encodeURIComponent(product.slug)}`}
                      className="inline-flex items-center justify-center px-5 py-2.5 border border-valiente-signal text-valiente-signal bg-transparent text-xs uppercase tracking-[0.06em] hover:opacity-75 transition-opacity self-start"
                    >
                      {pickText(COPY.shop.viewProduct, locale)}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
