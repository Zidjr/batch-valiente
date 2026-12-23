"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ProductPhotoCarousel } from "@/components/ProductPhotoCarousel";
import {
  ShopFilterSheet,
  type CategoryOption,
  type ShopFilterState,
} from "@/components/ShopFilterSheet";
import { SketchHoodieIcon } from "@/components/SketchIcons";
import {
  CURATED_PRODUCT_GALLERIES,
  resolveProductGallery,
} from "@/lib/images/slots";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import { fetchPublishedProducts } from "@/lib/supabase/storefront";
import type { Product } from "@/types/database";

function inferCategoryFromSlug(slug: string): string {
  const lower = slug.toLowerCase();
  if (lower.includes("ringer")) return "ringer-tees";
  if (lower.includes("hoodie")) return "hoodie-sets";
  if (lower.includes("shirt")) return "shirts";
  return "other";
}

function getCategoryLabel(category: string, locale: "en" | "ar"): string {
  switch (category) {
    case "all":
      return pickText(COPY.shop.allOption, locale);
    case "ringer-tees":
      return pickText(COPY.shop.catRingerTees, locale);
    case "shirts":
      return pickText(COPY.shop.catShirts, locale);
    case "hoodie-sets":
      return pickText(COPY.shop.catHoodieSets, locale);
    case "other":
      return pickText(COPY.shop.catOther, locale);
    default:
      return category.replace(/-/g, " ");
  }
}

interface FilterableItem {
  slug: string;
  searchText: string;
  category: string;
  priceEgp: number | null;
  sortOrder: number;
}

const DEFAULT_FILTERS: ShopFilterState = {
  category: "all",
  pricing: "all",
  sort: "featured",
};

function applyFilters<T extends FilterableItem>(
  items: T[],
  query: string,
  state: ShopFilterState
): T[] {
  const q = query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (state.category !== "all" && item.category !== state.category) {
      return false;
    }
    if (state.pricing === "priced" && item.priceEgp === null) {
      return false;
    }
    if (state.pricing === "tbc" && item.priceEgp !== null) {
      return false;
    }
    if (q && !item.searchText.includes(q)) {
      return false;
    }
    return true;
  });

  if (state.sort === "price-asc") {
    return [...filtered].sort((a, b) => {
      if (a.priceEgp === null && b.priceEgp === null) return a.sortOrder - b.sortOrder;
      if (a.priceEgp === null) return 1;
      if (b.priceEgp === null) return -1;
      return a.priceEgp - b.priceEgp;
    });
  }

  if (state.sort === "price-desc") {
    return [...filtered].sort((a, b) => {
      if (a.priceEgp === null && b.priceEgp === null) return a.sortOrder - b.sortOrder;
      if (a.priceEgp === null) return 1;
      if (b.priceEgp === null) return -1;
      return b.priceEgp - a.priceEgp;
    });
  }

  return filtered;
}

export default function ShopPage() {
  const { locale } = useLocale();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchDraft, setSearchDraft] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<ShopFilterState>(DEFAULT_FILTERS);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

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

  const isLiveCatalogue = products.length > 0;

  const liveItems = useMemo(
    () =>
      products.map((product, index) => ({
        product,
        slug: product.slug,
        searchText: `${product.name_en} ${product.name_ar} ${product.slug} ${product.category}`.toLowerCase(),
        category: (product.category || inferCategoryFromSlug(product.slug)).toLowerCase(),
        priceEgp: product.base_price_egp,
        sortOrder: product.sort_order ?? index,
      })),
    [products]
  );

  const slotItems = useMemo(
    () =>
      Object.entries(CURATED_PRODUCT_GALLERIES).map(([slug, imgs], index) => ({
        slug,
        imgs,
        searchText: `${slug} ${slug.replace(/-/g, " ")} ${inferCategoryFromSlug(slug)}`.toLowerCase(),
        category: inferCategoryFromSlug(slug),
        priceEgp: null as number | null,
        sortOrder: index,
      })),
    []
  );

  const categoryOptions = useMemo<CategoryOption[]>(() => {
    const source = isLiveCatalogue ? liveItems : slotItems;
    const seen = new Set<string>();
    for (const item of source) {
      if (item.category) seen.add(item.category);
    }
    return [
      { value: "all", label: getCategoryLabel("all", locale) },
      ...Array.from(seen).map((cat) => ({
        value: cat,
        label: getCategoryLabel(cat, locale),
      })),
    ];
  }, [isLiveCatalogue, liveItems, slotItems, locale]);

  const filteredLiveItems = useMemo(
    () => applyFilters(liveItems, searchQuery, filters),
    [liveItems, searchQuery, filters]
  );

  const filteredSlotItems = useMemo(
    () => applyFilters(slotItems, searchQuery, filters),
    [slotItems, searchQuery, filters]
  );

  const countMatches = useCallback(
    (draft: ShopFilterState) =>
      isLiveCatalogue
        ? applyFilters(liveItems, searchQuery, draft).length
        : applyFilters(slotItems, searchQuery, draft).length,
    [isLiveCatalogue, liveItems, slotItems, searchQuery]
  );

  const activeFilterCount =
    (filters.category !== "all" ? 1 : 0) +
    (filters.pricing !== "all" ? 1 : 0) +
    (filters.sort !== "featured" ? 1 : 0);

  const activeChips: Array<{ id: string; label: string; onRemove: () => void }> =
    [];
  if (searchQuery.trim()) {
    activeChips.push({
      id: "search",
      label: `"${searchQuery.trim()}"`,
      onRemove: () => {
        setSearchQuery("");
        setSearchDraft("");
      },
    });
  }
  if (filters.category !== "all") {
    activeChips.push({
      id: "category",
      label: getCategoryLabel(filters.category, locale),
      onRemove: () => setFilters((prev) => ({ ...prev, category: "all" })),
    });
  }
  if (filters.pricing !== "all") {
    activeChips.push({
      id: "pricing",
      label:
        filters.pricing === "priced"
          ? pickText(COPY.shop.pricingPriced, locale)
          : pickText(COPY.shop.pricingTbc, locale),
      onRemove: () => setFilters((prev) => ({ ...prev, pricing: "all" })),
    });
  }
  if (filters.sort !== "featured") {
    activeChips.push({
      id: "sort",
      label:
        filters.sort === "price-asc"
          ? pickText(COPY.shop.sortPriceAsc, locale)
          : pickText(COPY.shop.sortPriceDesc, locale),
      onRemove: () => setFilters((prev) => ({ ...prev, sort: "featured" })),
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSearchQuery(searchDraft);
  }

  function handleClearAll() {
    setSearchDraft("");
    setSearchQuery("");
    setFilters(DEFAULT_FILTERS);
  }

  const visibleCount = isLiveCatalogue
    ? filteredLiveItems.length
    : filteredSlotItems.length;

  return (
    <main className="w-full flex-1 bg-valiente-canvas text-valiente-signal">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-16 lg:py-[140px] space-y-8 sm:space-y-12 lg:space-y-14">
        <div className="border-b border-valiente-signal pb-6 sm:pb-10 space-y-3 sm:space-y-4">
          <h1 className="font-display text-4xl sm:text-7xl lg:text-8xl leading-[0.86] tracking-[-0.045em] uppercase text-valiente-signal">
            {pickText(COPY.shop.heading, locale)}
          </h1>
          <p className="text-xs sm:text-sm tracking-[0.04em] text-valiente-signal">
            {pickText(COPY.shop.subtitle, locale)}
          </p>
        </div>

        {/* Sticky Mobile Search & Filter Bar (desktop stays clean inline) */}
        {!loading && !error && (
          <div
            data-testid="shop-controls-bar"
            className="sticky top-14 md:static z-30 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-valiente-canvas border-b border-valiente-signal space-y-3"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 md:gap-4">
              <form
                role="search"
                onSubmit={handleSearchSubmit}
                className="flex items-stretch gap-2 flex-1 min-w-0"
              >
                <label htmlFor="shop-search-input" className="sr-only">
                  {pickText(COPY.shop.searchPlaceholder, locale)}
                </label>
                <input
                  id="shop-search-input"
                  data-testid="shop-search-input"
                  type="search"
                  inputMode="search"
                  enterKeyHint="search"
                  placeholder={pickText(COPY.shop.searchPlaceholder, locale)}
                  value={searchDraft}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setSearchDraft(nextVal);
                    if (nextVal === "") {
                      setSearchQuery("");
                    }
                  }}
                  className="flex-1 min-w-0 min-h-[44px] px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-base md:text-xs"
                />
                <button
                  type="submit"
                  data-testid="shop-search-submit"
                  className="min-h-[44px] min-w-[44px] px-3.5 md:px-5 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase tracking-[0.06em] cursor-pointer hover:opacity-85 transition-opacity shrink-0"
                >
                  {pickText(COPY.shop.searchSubmit, locale)}
                </button>
                <button
                  type="button"
                  data-testid="shop-filter-trigger"
                  onClick={() => setFilterSheetOpen(true)}
                  className="md:hidden min-h-[44px] min-w-[44px] px-3 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs uppercase tracking-[0.06em] inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    aria-hidden="true"
                  >
                    <path d="M4 6h16M7 12h10M10 18h4" />
                  </svg>
                  <span>
                    {pickText(COPY.shop.filterBtn, locale)}
                    {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                  </span>
                </button>
              </form>

              {/* Desktop inline quick category + sort controls */}
              <div className="hidden md:flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1.5">
                  {categoryOptions.map((cat) => {
                    const active = filters.category === cat.value;
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() =>
                          setFilters((prev) => ({
                            ...prev,
                            category: cat.value,
                          }))
                        }
                        className={`px-3 py-2 border border-valiente-signal text-xs uppercase tracking-[0.06em] cursor-pointer transition-opacity ${
                          active
                            ? "bg-valiente-signal text-valiente-canvas"
                            : "bg-transparent text-valiente-signal hover:opacity-75"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
                <select
                  aria-label={pickText(COPY.shop.sortLabel, locale)}
                  value={filters.sort}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      sort: e.target.value as ShopFilterState["sort"],
                    }))
                  }
                  className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs uppercase"
                >
                  <option value="featured">
                    {pickText(COPY.shop.sortFeatured, locale)}
                  </option>
                  <option value="price-asc">
                    {pickText(COPY.shop.sortPriceAsc, locale)}
                  </option>
                  <option value="price-desc">
                    {pickText(COPY.shop.sortPriceDesc, locale)}
                  </option>
                </select>
              </div>
            </div>

            {/* Active removable filter chips — single horizontally scrollable row */}
            {activeChips.length > 0 && (
              <div
                data-testid="active-filter-chips"
                className="flex flex-nowrap items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {activeChips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    data-testid={`active-chip-${chip.id}`}
                    onClick={chip.onRemove}
                    className="min-h-[44px] md:min-h-[32px] px-3 inline-flex items-center gap-2 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase tracking-[0.04em] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{chip.label}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
                <button
                  type="button"
                  data-testid="active-chips-clear"
                  onClick={handleClearAll}
                  className="min-h-[44px] md:min-h-[32px] px-3 inline-flex items-center border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs uppercase tracking-[0.04em] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {pickText(COPY.shop.clearFilters, locale)}
                </button>
              </div>
            )}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-8 lg:grid-cols-3 lg:gap-10">
            {[1, 2, 3, 4].map((idx) => (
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
        ) : !isLiveCatalogue ? (
          <div className="space-y-10 sm:space-y-14">
            <div
              data-testid="shop-catalogue-grid"
              className="space-y-6 sm:space-y-8"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xs sm:text-sm uppercase tracking-[0.06em] text-valiente-signal">
                  {pickText(COPY.shop.slotsPreviewHeading, locale)}
                </h2>
                <span className="text-[11px] sm:text-xs text-valiente-signal/80 shrink-0">
                  {visibleCount} {pickText(COPY.shop.resultsLabel, locale)}
                </span>
              </div>

              {filteredSlotItems.length === 0 ? (
                <div className="border border-valiente-signal p-6 space-y-4">
                  <p className="text-xs sm:text-sm text-valiente-signal">
                    {pickText(COPY.shop.noMatches, locale)}
                  </p>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="min-h-[44px] px-5 py-2 border border-valiente-signal text-valiente-signal text-xs uppercase tracking-[0.06em] cursor-pointer"
                  >
                    {pickText(COPY.shop.clearFilters, locale)}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-8 lg:grid-cols-3 lg:gap-10">
                  {filteredSlotItems.map(({ slug, imgs }) => (
                    <article
                      key={slug}
                      data-testid={`product-slot-${slug}`}
                      className="flex flex-col justify-between gap-2.5 sm:gap-4 border-b border-valiente-signal pb-4 sm:pb-6"
                    >
                      <ProductPhotoCarousel
                        images={imgs}
                        alt={slug}
                        testIdPrefix={`carousel-${slug}`}
                        compactMobile
                      />
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
                        <span className="text-[11px] sm:text-xs text-valiente-signal line-clamp-2 sm:truncate">
                          {slug.replace(/-/g, " ")} · {imgs.length}{" "}
                          {imgs.length === 1 ? "photo" : "photos"}
                        </span>
                        <span className="shrink-0 self-start sm:self-auto text-[10px] sm:text-xs uppercase px-2 py-1 sm:px-3 border border-valiente-signal text-valiente-signal">
                          {pickText(COPY.shop.priceTbc, locale)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <div className="border border-valiente-signal p-6 sm:p-10 text-center space-y-3 sm:space-y-4">
              <div className="flex justify-center text-valiente-signal">
                <SketchHoodieIcon className="w-9 h-9 sm:w-10 sm:h-10" />
              </div>
              <h2 className="text-lg sm:text-2xl tracking-[-0.02em] text-valiente-signal uppercase">
                {pickText(COPY.shop.emptyTitle, locale)}
              </h2>
              <p className="text-xs sm:text-sm text-valiente-signal max-w-lg mx-auto">
                {pickText(COPY.shop.emptyBody, locale)}
              </p>
              <p className="text-xs text-valiente-signal/80 max-w-lg mx-auto">
                {pickText(COPY.shop.slotsPreviewNote, locale)}
              </p>
            </div>
          </div>
        ) : filteredLiveItems.length === 0 ? (
          <div className="border border-valiente-signal p-6 space-y-4">
            <p className="text-xs sm:text-sm text-valiente-signal">
              {pickText(COPY.shop.noMatches, locale)}
            </p>
            <button
              type="button"
              onClick={handleClearAll}
              className="min-h-[44px] px-5 py-2 border border-valiente-signal text-valiente-signal text-xs uppercase tracking-[0.06em] cursor-pointer"
            >
              {pickText(COPY.shop.clearFilters, locale)}
            </button>
          </div>
        ) : (
          <div
            data-testid="shop-catalogue-grid"
            className="grid grid-cols-2 gap-3 sm:gap-8 lg:grid-cols-3 lg:gap-10"
          >
            {filteredLiveItems.map(({ product }) => {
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
                  className="flex flex-col justify-between gap-3 sm:gap-5 border-b border-valiente-signal pb-4 sm:pb-6"
                >
                  <ProductPhotoCarousel
                    images={gallery}
                    alt={title}
                    testIdPrefix={`carousel-${product.slug}`}
                    compactMobile
                  />

                  <div className="flex flex-col gap-3 sm:gap-4 flex-1 justify-between">
                    <div className="space-y-1.5 sm:space-y-2">
                      <h2 className="text-sm sm:text-xl tracking-[-0.02em] text-valiente-signal uppercase leading-tight">
                        {title}
                      </h2>
                      <div className="flex flex-wrap items-baseline gap-2 sm:gap-3">
                        {product.base_price_egp === null ? (
                          <span
                            data-testid={`price-tbc-${product.slug}`}
                            className="inline-flex items-center px-2 py-0.5 sm:px-3 sm:py-1 border border-valiente-signal text-valiente-signal text-[10px] sm:text-xs uppercase"
                          >
                            {pickText(COPY.shop.priceTbc, locale)}
                          </span>
                        ) : (
                          <>
                            <span className="text-sm sm:text-lg text-valiente-signal">
                              {pickText(COPY.shop.currency, locale)}{" "}
                              {product.base_price_egp}
                            </span>
                            {product.compare_at_price_egp && (
                              <span className="text-[11px] sm:text-xs text-valiente-signal/65 line-through">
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
                      className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center px-3 py-2.5 sm:px-5 border border-valiente-signal text-valiente-signal bg-transparent text-[11px] sm:text-xs uppercase tracking-[0.06em] hover:opacity-75 transition-opacity sm:self-start"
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

      {filterSheetOpen && (
        <ShopFilterSheet
          value={filters}
          categories={categoryOptions}
          countMatches={countMatches}
          onApply={setFilters}
          onClose={() => setFilterSheetOpen(false)}
        />
      )}
    </main>
  );
}
