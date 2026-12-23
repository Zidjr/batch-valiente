"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";

export type PricingFilter = "all" | "priced" | "tbc";
export type SortOption = "featured" | "price-asc" | "price-desc";

export interface ShopFilterState {
  category: string;
  pricing: PricingFilter;
  sort: SortOption;
}

export interface CategoryOption {
  value: string;
  label: string;
}

interface ShopFilterSheetProps {
  open: boolean;
  value: ShopFilterState;
  categories: CategoryOption[];
  countMatches: (draft: ShopFilterState) => number;
  onApply: (next: ShopFilterState) => void;
  onClose: () => void;
}

const DEFAULT_FILTER_STATE: ShopFilterState = {
  category: "all",
  pricing: "all",
  sort: "featured",
};

export function ShopFilterSheet({
  value,
  categories,
  countMatches,
  onApply,
  onClose,
}: Omit<ShopFilterSheetProps, "open">) {
  const { locale } = useLocale();
  const [draft, setDraft] = useState<ShopFilterState>(value);
  const pushedHistoryRef = useRef(false);

  useEffect(() => {
    const prevOverflowY = document.documentElement.style.overflowY;
    document.documentElement.style.overflowY = "hidden";

    if (typeof window !== "undefined") {
      window.history.pushState({ batchOverlay: "shop-filter" }, "");
      pushedHistoryRef.current = true;
    }

    const handleCloseClean = (fromPopState: boolean) => {
      if (!fromPopState && pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        if (
          typeof window !== "undefined" &&
          window.history.state?.batchOverlay === "shop-filter"
        ) {
          window.history.back();
        }
      } else if (fromPopState) {
        pushedHistoryRef.current = false;
      }
      onClose();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleCloseClean(false);
      }
    };
    const onPopState = () => {
      handleCloseClean(true);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", onPopState);

    return () => {
      document.documentElement.style.overflowY = prevOverflowY;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", onPopState);
      if (
        pushedHistoryRef.current &&
        typeof window !== "undefined" &&
        window.history.state?.batchOverlay === "shop-filter"
      ) {
        pushedHistoryRef.current = false;
        window.history.back();
      }
    };
  }, [onClose]);

  const previewCount = countMatches(draft);

  function handleDismiss() {
    onClose();
  }

  function handleApply() {
    onApply(draft);
    onClose();
  }

  function handleClear() {
    setDraft(DEFAULT_FILTER_STATE);
    onApply(DEFAULT_FILTER_STATE);
  }

  return (
    <div
      data-testid="shop-filter-sheet"
      role="dialog"
      aria-modal="true"
      aria-label={pickText(COPY.shop.filterTitle, locale)}
      className="fixed inset-0 z-50 valiente-drawer-height flex flex-col justify-end bg-valiente-midnight/55"
    >
      {/* Backdrop dismissal target */}
      <button
        type="button"
        aria-label={pickText(COPY.nav.closeMenu, locale)}
        onClick={handleDismiss}
        className="flex-1 w-full cursor-pointer"
      />

      {/* Bottom Sheet Panel (max-h-[85dvh], drag handle, sticky footer) */}
      <div className="w-full max-w-xl mx-auto valiente-sheet-max-height bg-valiente-canvas text-valiente-signal border-t-2 border-x border-valiente-signal flex flex-col pb-[env(safe-area-inset-bottom)]">
        {/* Visual drag handle */}
        <div className="pt-2.5 pb-1 flex justify-center shrink-0" aria-hidden="true">
          <span className="block w-10 h-1 bg-valiente-signal/45" />
        </div>

        {/* Sheet Header */}
        <div className="px-4 pb-3 border-b border-valiente-signal flex items-center justify-between gap-3 shrink-0">
          <h2 className="text-sm uppercase tracking-[0.08em] text-valiente-signal">
            {pickText(COPY.shop.filterTitle, locale)}
          </h2>
          <button
            type="button"
            data-testid="shop-filter-close"
            aria-label={pickText(COPY.nav.closeMenu, locale)}
            onClick={handleDismiss}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-valiente-signal text-valiente-signal text-lg leading-none cursor-pointer"
          >
            ×
          </button>
        </div>

        {/* Scrollable Facets */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
          {/* Garment Type */}
          <div className="space-y-2.5">
            <p className="text-xs uppercase tracking-[0.08em] text-valiente-signal/80">
              {pickText(COPY.shop.categoryLabel, locale)}
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const selected = draft.category === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    aria-pressed={selected}
                    data-testid={`filter-cat-${cat.value}`}
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, category: cat.value }))
                    }
                    className={`min-h-[44px] px-4 py-2 border border-valiente-signal text-xs uppercase tracking-[0.06em] cursor-pointer ${
                      selected
                        ? "bg-valiente-signal text-valiente-canvas"
                        : "bg-valiente-canvas text-valiente-signal"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pricing Availability */}
          <div className="space-y-2.5 border-t border-valiente-signal/30 pt-5">
            <p className="text-xs uppercase tracking-[0.08em] text-valiente-signal/80">
              {pickText(COPY.shop.pricingLabel, locale)}
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["all", COPY.shop.allOption],
                  ["priced", COPY.shop.pricingPriced],
                  ["tbc", COPY.shop.pricingTbc],
                ] as const
              ).map(([key, label]) => {
                const selected = draft.pricing === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={selected}
                    data-testid={`filter-pricing-${key}`}
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, pricing: key }))
                    }
                    className={`min-h-[44px] px-4 py-2 border border-valiente-signal text-xs uppercase tracking-[0.06em] cursor-pointer ${
                      selected
                        ? "bg-valiente-signal text-valiente-canvas"
                        : "bg-valiente-canvas text-valiente-signal"
                    }`}
                  >
                    {pickText(label, locale)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sort Order */}
          <div className="space-y-2.5 border-t border-valiente-signal/30 pt-5">
            <p className="text-xs uppercase tracking-[0.08em] text-valiente-signal/80">
              {pickText(COPY.shop.sortLabel, locale)}
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["featured", COPY.shop.sortFeatured],
                  ["price-asc", COPY.shop.sortPriceAsc],
                  ["price-desc", COPY.shop.sortPriceDesc],
                ] as const
              ).map(([key, label]) => {
                const selected = draft.sort === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={selected}
                    data-testid={`filter-sort-${key}`}
                    onClick={() => setDraft((prev) => ({ ...prev, sort: key }))}
                    className={`min-h-[44px] px-4 py-2 border border-valiente-signal text-xs uppercase tracking-[0.06em] cursor-pointer ${
                      selected
                        ? "bg-valiente-signal text-valiente-canvas"
                        : "bg-valiente-canvas text-valiente-signal"
                    }`}
                  >
                    {pickText(label, locale)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Action Row */}
        <div className="px-4 py-3 border-t border-valiente-signal bg-valiente-canvas flex items-center gap-3 shrink-0">
          <button
            type="button"
            data-testid="shop-filter-clear"
            onClick={handleClear}
            className="min-h-[48px] px-5 py-3 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs uppercase tracking-[0.08em] cursor-pointer"
          >
            {pickText(COPY.shop.clearFilters, locale)}
          </button>
          <button
            type="button"
            data-testid="shop-filter-apply"
            onClick={handleApply}
            className="flex-1 min-h-[48px] px-5 py-3 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase tracking-[0.08em] cursor-pointer"
          >
            {pickText(COPY.shop.showResults, locale)} ({previewCount})
          </button>
        </div>
      </div>
    </div>
  );
}
