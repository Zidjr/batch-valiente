"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  createAdminProduct,
  createDiscountCode,
  deleteAdminProduct,
  deletePriceTier,
  fetchAdminProducts,
  fetchAllPriceTiers,
  fetchDiscountCodes,
  toggleDiscountCode,
  updateAdminProduct,
  upsertPriceTier,
} from "@/lib/supabase/admin-crud";
import type {
  DiscountCode,
  PriceTier,
  Product,
  ProductStatus,
} from "@/types/database";

export function AdminProductsTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [tiers, setTiers] = useState<PriceTier[]>([]);
  const [discounts, setDiscounts] = useState<DiscountCode[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // New product form
  const [slug, setSlug] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [category, setCategory] = useState("hoodies");
  const [price, setPrice] = useState("750");
  const [imagePath, setImagePath] = useState("");
  const [status, setStatus] = useState<ProductStatus>("published");
  const [visible, setVisible] = useState(true);
  const [featured, setFeatured] = useState(false);

  // Quick inline price edit + full product editor + two-step delete
  const [priceEdits, setPriceEdits] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name_en: "",
    name_ar: "",
    description_en: "",
    description_ar: "",
    category: "",
    base_price_egp: "",
    compare_at_price_egp: "",
    status: "published" as ProductStatus,
    visible: true,
    featured: false,
    sort_order: "1",
    image_paths_text: "",
  });

  // Price tier form
  const [tierProductId, setTierProductId] = useState("");
  const [tierMinQty, setTierMinQty] = useState("12");
  const [tierPrice, setTierPrice] = useState("500");

  // Discount code form
  const [dcCode, setDcCode] = useState("");
  const [dcPercent, setDcPercent] = useState("10");
  const [dcLimit, setDcLimit] = useState("50");

  const loadAll = useCallback(async () => {
    const [pRes, tRes, dRes] = await Promise.all([
      fetchAdminProducts(),
      fetchAllPriceTiers(),
      fetchDiscountCodes(),
    ]);
    if (pRes.error) setError(pRes.error);
    setProducts(pRes.data);
    setTiers(tRes.data);
    setDiscounts(dRes.data);

    const map: Record<string, string> = {};
    for (const p of pRes.data) {
      map[p.id] = p.base_price_egp !== null ? String(p.base_price_egp) : "";
    }
    setPriceEdits(map);
    if (pRes.data.length > 0) {
      setTierProductId((prev) => prev || pRes.data[0].id);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadAll();
    });
  }, [loadAll]);

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);
    const parsedPrice = price.trim() ? Number(price) : null;
    const res = await createAdminProduct({
      slug: slug.trim().toLowerCase(),
      name_en: nameEn.trim(),
      name_ar: nameAr.trim(),
      description_en: descEn.trim(),
      description_ar: descAr.trim(),
      category: category.trim(),
      base_price_egp: parsedPrice,
      image_paths: imagePath
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean),
      status,
      visible,
      featured,
      sort_order: products.length + 1,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setSlug("");
    setNameEn("");
    setNameAr("");
    setDescEn("");
    setDescAr("");
    setImagePath("");
    setSavedNotice("Product created.");
    await loadAll();
  }

  async function handleSaveProductPrice(product: Product) {
    setError(null);
    setSavedNotice(null);
    const raw = (priceEdits[product.id] ?? "").trim();
    const nextPrice = raw === "" ? null : Number(raw);
    if (nextPrice !== null && !(nextPrice > 0)) {
      setError("Price must be positive or left blank (TBC).");
      return;
    }
    const res = await updateAdminProduct(product.id, {
      base_price_egp: nextPrice,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setSavedNotice(`Updated price for ${product.name_en}.`);
    await loadAll();
  }

  function startFullEdit(product: Product) {
    setError(null);
    setSavedNotice(null);
    setEditingProductId(product.id);
    setEditForm({
      name_en: product.name_en,
      name_ar: product.name_ar,
      description_en: product.description_en ?? "",
      description_ar: product.description_ar ?? "",
      category: product.category ?? "",
      base_price_egp:
        product.base_price_egp !== null ? String(product.base_price_egp) : "",
      compare_at_price_egp:
        product.compare_at_price_egp !== null
          ? String(product.compare_at_price_egp)
          : "",
      status: product.status,
      visible: product.visible,
      featured: product.featured,
      sort_order: String(product.sort_order ?? 1),
      image_paths_text: (product.image_paths ?? []).join("\n"),
    });
  }

  async function handleSaveFullEdit(productId: string) {
    setError(null);
    setSavedNotice(null);
    const baseRaw = editForm.base_price_egp.trim();
    const compareRaw = editForm.compare_at_price_egp.trim();
    const basePrice = baseRaw === "" ? null : Number(baseRaw);
    const comparePrice = compareRaw === "" ? null : Number(compareRaw);

    if (basePrice !== null && !(basePrice > 0)) {
      setError("Base price must be positive or blank (TBC).");
      return;
    }
    if (comparePrice !== null && !(comparePrice > 0)) {
      setError("Compare-at price must be positive or blank.");
      return;
    }

    const parsedImages = editForm.image_paths_text
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await updateAdminProduct(productId, {
      name_en: editForm.name_en.trim(),
      name_ar: editForm.name_ar.trim(),
      description_en: editForm.description_en.trim(),
      description_ar: editForm.description_ar.trim(),
      category: editForm.category.trim(),
      base_price_egp: basePrice,
      compare_at_price_egp: comparePrice,
      status: editForm.status,
      visible: editForm.visible,
      featured: editForm.featured,
      sort_order: Number(editForm.sort_order) || 1,
      image_paths: parsedImages,
    });

    if (res.error) {
      setError(res.error);
      return;
    }
    setEditingProductId(null);
    setSavedNotice("Product changes saved.");
    await loadAll();
  }

  async function handleConfirmDelete(id: string) {
    setError(null);
    const res = await deleteAdminProduct(id);
    setConfirmDeleteId(null);
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadAll();
  }

  async function handleAddTier(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!tierProductId) return;
    const res = await upsertPriceTier(
      tierProductId,
      Number(tierMinQty),
      Number(tierPrice)
    );
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadAll();
  }

  async function handleAddDiscount(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await createDiscountCode({
      code: dcCode,
      percent: Number(dcPercent),
      expires_at: null,
      usage_limit: dcLimit ? Number(dcLimit) : null,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setDcCode("");
    await loadAll();
  }

  return (
    <section className="space-y-12">
      {error && (
        <p
          role="alert"
          className="text-xs text-valiente-signal border-s-2 border-valiente-signal ps-3"
        >
          {error}
        </p>
      )}
      {savedNotice && (
        <p className="text-xs text-valiente-signal border-s-2 border-valiente-signal ps-3">
          {savedNotice}
        </p>
      )}

      {/* Create Product */}
      <form
        data-testid="new-product-form"
        onSubmit={handleCreateProduct}
        className="border-t border-valiente-signal pt-6 space-y-4"
      >
        <h2 className="font-display text-2xl sm:text-3xl tracking-[-0.03em] text-valiente-signal uppercase">
          Add Product
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Slug (e.g. senior-zip-hoodie)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <input
            type="text"
            required
            placeholder="Name (English)"
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <input
            type="text"
            required
            placeholder="Name (Arabic)"
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <input
            type="text"
            placeholder="Description (English)"
            value={descEn}
            onChange={(e) => setDescEn(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <input
            type="text"
            placeholder="Description (Arabic)"
            value={descAr}
            onChange={(e) => setDescAr(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <input
            type="number"
            min={1}
            placeholder="Base Price (EGP)"
            title="Leave blank if price is still TBC"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <input
            type="text"
            placeholder="Category (e.g. hoodies)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <input
            type="text"
            placeholder="Image path(s) (comma-separated, optional)"
            value={imagePath}
            onChange={(e) => setImagePath(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProductStatus)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
            />
            Visible in Shop
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            Featured
          </label>
          <button
            type="submit"
            className="px-6 py-2 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase tracking-[0.08em] cursor-pointer hover:opacity-85"
          >
            Create Product
          </button>
        </div>
      </form>

      {/* Product List */}
      <div className="space-y-4 border-t border-valiente-signal pt-6">
        <h2 className="font-display text-2xl sm:text-3xl tracking-[-0.03em] text-valiente-signal uppercase">
          Catalogue Products &amp; Pricing
        </h2>
        {products.map((p) => {
          const isEditing = editingProductId === p.id;
          return (
            <div
              key={p.id}
              data-testid={`admin-product-${p.slug}`}
              className="border-t border-valiente-signal/50 pt-4 space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="text-base text-valiente-signal uppercase">
                    {p.name_en} · {p.name_ar}
                  </p>
                  <p className="text-xs text-valiente-signal/80">
                    {p.slug} · {p.status} · {p.visible ? "Visible" : "Hidden"} ·{" "}
                    {p.base_price_egp !== null
                      ? `LE ${p.base_price_egp}`
                      : "Price TBC"}
                    {p.compare_at_price_egp
                      ? ` (was LE ${p.compare_at_price_egp})`
                      : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    data-testid={`edit-price-${p.slug}`}
                    placeholder="TBC"
                    value={
                      priceEdits[p.id] ??
                      (p.base_price_egp !== null
                        ? String(p.base_price_egp)
                        : "")
                    }
                    onChange={(e) =>
                      setPriceEdits((prev) => ({
                        ...prev,
                        [p.id]: e.target.value,
                      }))
                    }
                    className="w-24 px-2.5 py-1.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                  />
                  <button
                    type="button"
                    data-testid={`save-product-${p.slug}`}
                    onClick={() => handleSaveProductPrice(p)}
                    className="px-4 py-1.5 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase cursor-pointer hover:opacity-85"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    data-testid={`edit-full-product-${p.slug}`}
                    onClick={() =>
                      isEditing ? setEditingProductId(null) : startFullEdit(p)
                    }
                    className="px-3.5 py-1.5 border border-valiente-signal text-valiente-signal text-xs uppercase cursor-pointer hover:opacity-75"
                  >
                    {isEditing ? "Close" : "Edit All"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateAdminProduct(p.id, { visible: !p.visible });
                      await loadAll();
                    }}
                    className="px-3.5 py-1.5 border border-valiente-signal text-valiente-signal text-xs uppercase cursor-pointer hover:opacity-75"
                  >
                    {p.visible ? "Hide" : "Show"}
                  </button>

                  {confirmDeleteId === p.id ? (
                    <button
                      type="button"
                      data-testid={`confirm-delete-product-${p.slug}`}
                      onClick={() => handleConfirmDelete(p.id)}
                      className="px-4 py-1.5 border-2 border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-testid={`delete-product-${p.slug}`}
                      onClick={() => setConfirmDeleteId(p.id)}
                      className="px-3.5 py-1.5 border border-valiente-signal text-valiente-signal text-xs uppercase cursor-pointer hover:opacity-75"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="border-t border-valiente-signal/40 pt-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Name (English)"
                      value={editForm.name_en}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          name_en: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Name (Arabic)"
                      value={editForm.name_ar}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          name_ar: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Category"
                      value={editForm.category}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Description (English)"
                      value={editForm.description_en}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          description_en: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Description (Arabic)"
                      value={editForm.description_ar}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          description_ar: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <select
                      value={editForm.status}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          status: e.target.value as ProductStatus,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Archived</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      placeholder="Base Price (EGP or blank TBC)"
                      value={editForm.base_price_egp}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          base_price_egp: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="Compare-At Price (optional)"
                      value={editForm.compare_at_price_egp}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          compare_at_price_egp: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="Sort Order"
                      value={editForm.sort_order}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          sort_order: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[11px] uppercase tracking-[0.06em]">
                      Image Paths / URLs (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={editForm.image_paths_text}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          image_paths_text: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    {editForm.image_paths_text.trim() && (
                      <div className="flex flex-wrap gap-3 pt-1">
                        {editForm.image_paths_text
                          .split(/[\n,]/)
                          .map((s) => s.trim())
                          .filter(Boolean)
                          .slice(0, 6)
                          .map((src, i) => (
                            <div
                              key={`${src}-${i}`}
                              className="bg-valiente-midnight p-1 border border-valiente-signal w-16 h-20 relative"
                            >
                              <Image
                                src={src}
                                alt={`Preview ${i + 1}`}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-5 text-xs">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editForm.visible}
                        onChange={(e) =>
                          setEditForm((prev) => ({
                            ...prev,
                            visible: e.target.checked,
                          }))
                        }
                      />
                      Visible
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editForm.featured}
                        onChange={(e) =>
                          setEditForm((prev) => ({
                            ...prev,
                            featured: e.target.checked,
                          }))
                        }
                      />
                      Featured
                    </label>
                    <button
                      type="button"
                      onClick={() => handleSaveFullEdit(p.id)}
                      className="px-5 py-2 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase cursor-pointer"
                    >
                      Save Full Product
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tiered Pricing & Discount Codes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 border-t border-valiente-signal pt-6">
        <div className="space-y-4">
          <h3 className="text-lg text-valiente-signal uppercase tracking-[0.04em]">
            Tiered Quantity Pricing
          </h3>
          <form onSubmit={handleAddTier} className="flex flex-wrap gap-2">
            <select
              value={tierProductId}
              onChange={(e) => setTierProductId(e.target.value)}
              className="px-3 py-1.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name_en}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              placeholder="Min Qty"
              value={tierMinQty}
              onChange={(e) => setTierMinQty(e.target.value)}
              className="w-20 px-2.5 py-1.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
            />
            <input
              type="number"
              min={1}
              placeholder="EGP"
              value={tierPrice}
              onChange={(e) => setTierPrice(e.target.value)}
              className="w-24 px-2.5 py-1.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
            />
            <button
              type="submit"
              className="px-4 py-1.5 border border-valiente-signal text-valiente-signal bg-transparent text-xs uppercase cursor-pointer hover:opacity-75"
            >
              Save Tier
            </button>
          </form>

          <ul className="space-y-2 text-xs">
            {tiers.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between border-t border-valiente-signal/40 pt-2"
              >
                <span>
                  Min {t.min_qty} pcs → LE {t.price_egp}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await deletePriceTier(t.id);
                    await loadAll();
                  }}
                  className="text-valiente-signal uppercase underline underline-offset-4 cursor-pointer"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg text-valiente-signal uppercase tracking-[0.04em]">
            Discount Codes
          </h3>
          <form onSubmit={handleAddDiscount} className="flex flex-wrap gap-2">
            <input
              type="text"
              required
              data-testid="new-discount-code"
              placeholder="Code (e.g. GRAD10)"
              value={dcCode}
              onChange={(e) => setDcCode(e.target.value.toUpperCase())}
              className="px-3 py-1.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs uppercase"
            />
            <input
              type="number"
              min={1}
              max={100}
              required
              placeholder="% off"
              value={dcPercent}
              onChange={(e) => setDcPercent(e.target.value)}
              className="w-20 px-2.5 py-1.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
            />
            <input
              type="number"
              min={1}
              placeholder="Limit"
              value={dcLimit}
              onChange={(e) => setDcLimit(e.target.value)}
              className="w-20 px-2.5 py-1.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
            />
            <button
              type="submit"
              data-testid="create-discount-btn"
              className="px-4 py-1.5 border border-valiente-signal text-valiente-signal bg-transparent text-xs uppercase cursor-pointer hover:opacity-75"
            >
              Create Code
            </button>
          </form>

          <ul className="space-y-2 text-xs">
            {discounts.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between border-t border-valiente-signal/40 pt-2"
              >
                <span>
                  {d.code} ({d.percent}% off · used {d.used_count}
                  {d.usage_limit ? `/${d.usage_limit}` : ""})
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await toggleDiscountCode(d.id, !d.active);
                    await loadAll();
                  }}
                  className="text-valiente-signal uppercase underline underline-offset-4 cursor-pointer"
                >
                  {d.active ? "Active" : "Paused"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
