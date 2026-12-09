"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { CURATED_GALLERY_BATCH_IMAGES } from "@/lib/images/slots";
import {
  createAdminFaq,
  createAdminGalleryItem,
  deleteAdminFaq,
  deleteAdminGalleryItem,
  fetchAdminFaqs,
  fetchAdminGallery,
  fetchAdminSettings,
  saveAdminSetting,
  updateAdminFaq,
  updateAdminGalleryItem,
} from "@/lib/supabase/admin-crud";
import type { FaqItem, GalleryItem } from "@/types/database";

export function AdminContentTab() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Bilingual hero + announcement bar
  const [heroSubEn, setHeroSubEn] = useState("");
  const [heroSubAr, setHeroSubAr] = useState("");
  const [annEnabled, setAnnEnabled] = useState(false);
  const [annEn, setAnnEn] = useState("");
  const [annAr, setAnnAr] = useState("");

  // Bilingual FAQ form & inline edit
  const [qEn, setQEn] = useState("");
  const [qAr, setQAr] = useState("");
  const [aEn, setAEn] = useState("");
  const [aAr, setAAr] = useState("");
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqEditDraft, setFaqEditDraft] = useState({
    question_en: "",
    question_ar: "",
    answer_en: "",
    answer_ar: "",
  });

  // Past Batches with Images form & inline edit
  const [imgPath, setImgPath] = useState("");
  const [capEn, setCapEn] = useState("");
  const [capAr, setCapAr] = useState("");
  const [batchLabel, setBatchLabel] = useState("");
  const [editingBatchId, setEditingBatchId] = useState<string | null>(null);
  const [batchEditDraft, setBatchEditDraft] = useState({
    image_path: "",
    batch_label: "",
    caption_en: "",
    caption_ar: "",
  });

  const loadContent = useCallback(async () => {
    const [fRes, gRes, sRes] = await Promise.all([
      fetchAdminFaqs(),
      fetchAdminGallery(),
      fetchAdminSettings(),
    ]);
    if (fRes.error) setError(fRes.error);
    setFaqs(fRes.data);
    setGallery(gRes.data);

    const hero = sRes.data.find((s) => s.key === "homepage_hero")?.value_json as
      | { subhead_en?: string; subhead_ar?: string }
      | undefined;
    if (hero) {
      setHeroSubEn(hero.subhead_en ?? "");
      setHeroSubAr(hero.subhead_ar ?? "");
    }
    const ann = sRes.data.find((s) => s.key === "announcement")?.value_json as
      | { enabled?: boolean; text_en?: string; text_ar?: string }
      | undefined;
    if (ann) {
      setAnnEnabled(Boolean(ann.enabled));
      setAnnEn(ann.text_en ?? "");
      setAnnAr(ann.text_ar ?? "");
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadContent();
    });
  }, [loadContent]);

  async function handleSaveBilingualBanner(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);
    const r1 = await saveAdminSetting(
      "homepage_hero",
      { subhead_en: heroSubEn, subhead_ar: heroSubAr },
      true
    );
    const r2 = await saveAdminSetting(
      "announcement",
      { enabled: annEnabled, text_en: annEn, text_ar: annAr },
      true
    );
    if (r1.error || r2.error) {
      setError(r1.error ?? r2.error ?? "Failed saving content.");
      return;
    }
    setSavedNotice("Bilingual hero & announcement saved.");
  }

  async function handleAddFaq(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await createAdminFaq({
      question_en: qEn.trim(),
      question_ar: qAr.trim(),
      answer_en: aEn.trim(),
      answer_ar: aAr.trim(),
      sort_order: faqs.length + 1,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setQEn("");
    setQAr("");
    setAEn("");
    setAAr("");
    await loadContent();
  }

  async function handleSaveFaqEdit(id: string) {
    setError(null);
    const res = await updateAdminFaq(id, {
      question_en: faqEditDraft.question_en.trim(),
      question_ar: faqEditDraft.question_ar.trim(),
      answer_en: faqEditDraft.answer_en.trim(),
      answer_ar: faqEditDraft.answer_ar.trim(),
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setEditingFaqId(null);
    await loadContent();
  }

  async function handleAddGallery(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await createAdminGalleryItem({
      image_path: imgPath.trim(),
      caption_en: capEn.trim(),
      caption_ar: capAr.trim(),
      batch_label: batchLabel.trim(),
      sort_order: gallery.length + 1,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setImgPath("");
    setCapEn("");
    setCapAr("");
    setBatchLabel("");
    setSavedNotice("Batch added to Past Batches.");
    await loadContent();
  }

  async function handleSaveBatchEdit(id: string) {
    setError(null);
    const res = await updateAdminGalleryItem(id, {
      image_path: batchEditDraft.image_path.trim(),
      batch_label: batchEditDraft.batch_label.trim(),
      caption_en: batchEditDraft.caption_en.trim(),
      caption_ar: batchEditDraft.caption_ar.trim(),
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setEditingBatchId(null);
    setSavedNotice("Batch entry updated.");
    await loadContent();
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

      {/* Past Batches with Images */}
      <div className="border-t border-valiente-signal pt-6 space-y-6">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-3xl tracking-[-0.03em] text-valiente-signal uppercase">
            Past Batches — Add &amp; Edit Batches with Images
          </h2>
          <p className="text-xs text-valiente-signal/80">
            Publish or edit Past Batches shown on the storefront with an image
            URL/path, batch label, and bilingual captions.
          </p>
        </div>

        <form
          onSubmit={handleAddGallery}
          className="space-y-4 border-t border-valiente-signal/40 pt-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              data-testid="batch-image-path"
              placeholder="Image URL or path (e.g. /images/gallery/batch-01.jpg)"
              value={imgPath}
              onChange={(e) => setImgPath(e.target.value)}
              className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
            />
            <input
              type="text"
              data-testid="batch-label-input"
              placeholder="Batch label (e.g. AUC CS 2026)"
              value={batchLabel}
              onChange={(e) => setBatchLabel(e.target.value)}
              className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
            />
            <input
              type="text"
              placeholder="Caption (English)"
              value={capEn}
              onChange={(e) => setCapEn(e.target.value)}
              className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
            />
            <input
              type="text"
              placeholder="Caption (Arabic)"
              value={capAr}
              onChange={(e) => setCapAr(e.target.value)}
              className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
            />
          </div>

          {/* Quick-pick synced gallery assets + live Midnight preview */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="text-valiente-signal/80">Quick-pick image:</span>
            {CURATED_GALLERY_BATCH_IMAGES.map((preset, idx) => (
              <button
                key={preset}
                type="button"
                onClick={() => setImgPath(preset)}
                className="px-2.5 py-1 border border-valiente-signal text-valiente-signal cursor-pointer hover:opacity-75"
              >
                Bazaar Photo {idx + 1}
              </button>
            ))}
          </div>

          {imgPath.trim() && (
            <div className="bg-valiente-midnight p-2 border border-valiente-signal w-28 h-36 relative">
              <Image
                src={imgPath.trim()}
                alt="Batch image preview"
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          )}

          <button
            type="submit"
            data-testid="add-batch-btn"
            className="px-6 py-2 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase tracking-[0.08em] cursor-pointer hover:opacity-85"
          >
            Add Batch with Image
          </button>
        </form>

        <ul className="space-y-4 text-xs">
          {gallery.map((g) => {
            const isEditing = editingBatchId === g.id;
            return (
              <li
                key={g.id}
                className="border-t border-valiente-signal/40 pt-4 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {g.image_path && (
                      <div className="bg-valiente-midnight p-1 border border-valiente-signal w-14 h-16 relative shrink-0">
                        <Image
                          src={g.image_path}
                          alt={g.batch_label || g.caption_en || "Batch photo"}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="space-y-1">
                      <p className="text-sm text-valiente-signal">
                        {g.batch_label || g.image_path}
                      </p>
                      <p className="text-valiente-signal/80">
                        {g.caption_en}
                        {g.caption_ar ? ` · ${g.caption_ar}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (isEditing) {
                          setEditingBatchId(null);
                        } else {
                          setEditingBatchId(g.id);
                          setBatchEditDraft({
                            image_path: g.image_path,
                            batch_label: g.batch_label,
                            caption_en: g.caption_en,
                            caption_ar: g.caption_ar,
                          });
                        }
                      }}
                      className="px-3 py-1 border border-valiente-signal text-valiente-signal uppercase cursor-pointer"
                    >
                      {isEditing ? "Close" : "Edit"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await updateAdminGalleryItem(g.id, {
                          visible: !g.visible,
                        });
                        await loadContent();
                      }}
                      className="px-3 py-1 border border-valiente-signal text-valiente-signal uppercase cursor-pointer"
                    >
                      {g.visible ? "Hide" : "Show"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteAdminGalleryItem(g.id);
                        await loadContent();
                      }}
                      className="text-valiente-signal uppercase underline underline-offset-4 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {isEditing && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <input
                      type="text"
                      placeholder="Image path / URL"
                      value={batchEditDraft.image_path}
                      onChange={(e) =>
                        setBatchEditDraft((prev) => ({
                          ...prev,
                          image_path: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Batch label"
                      value={batchEditDraft.batch_label}
                      onChange={(e) =>
                        setBatchEditDraft((prev) => ({
                          ...prev,
                          batch_label: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Caption (English)"
                      value={batchEditDraft.caption_en}
                      onChange={(e) =>
                        setBatchEditDraft((prev) => ({
                          ...prev,
                          caption_en: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Caption (Arabic)"
                      value={batchEditDraft.caption_ar}
                      onChange={(e) =>
                        setBatchEditDraft((prev) => ({
                          ...prev,
                          caption_ar: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <div>
                      <button
                        type="button"
                        onClick={() => handleSaveBatchEdit(g.id)}
                        className="px-5 py-2 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase cursor-pointer"
                      >
                        Save Batch
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Bilingual Hero & Announcement */}
      <form
        onSubmit={handleSaveBilingualBanner}
        className="border-t border-valiente-signal pt-6 space-y-4"
      >
        <h2 className="font-display text-2xl sm:text-3xl tracking-[-0.03em] text-valiente-signal uppercase">
          Bilingual Hero &amp; Announcement Bar
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Hero subhead (English)"
            value={heroSubEn}
            onChange={(e) => setHeroSubEn(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <input
            type="text"
            placeholder="Hero subhead (Arabic)"
            value={heroSubAr}
            onChange={(e) => setHeroSubAr(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <input
            type="text"
            placeholder="Announcement (English)"
            value={annEn}
            onChange={(e) => setAnnEn(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <input
            type="text"
            placeholder="Announcement (Arabic)"
            value={annAr}
            onChange={(e) => setAnnAr(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={annEnabled}
              onChange={(e) => setAnnEnabled(e.target.checked)}
            />
            Show Announcement Bar
          </label>
          <button
            type="submit"
            className="px-5 py-2 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase cursor-pointer hover:opacity-85"
          >
            Save Content
          </button>
        </div>
      </form>

      {/* Bilingual FAQs */}
      <div className="border-t border-valiente-signal pt-6 space-y-4">
        <h3 className="font-display text-2xl sm:text-3xl tracking-[-0.03em] text-valiente-signal uppercase">
          Bilingual FAQ Entries
        </h3>
        <form
          onSubmit={handleAddFaq}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <input
            type="text"
            required
            data-testid="faq-question-en"
            placeholder="Question (English)"
            value={qEn}
            onChange={(e) => setQEn(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <input
            type="text"
            required
            data-testid="faq-question-ar"
            placeholder="Question (Arabic)"
            value={qAr}
            onChange={(e) => setQAr(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <input
            type="text"
            required
            data-testid="faq-answer-en"
            placeholder="Answer (English)"
            value={aEn}
            onChange={(e) => setAEn(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <input
            type="text"
            required
            data-testid="faq-answer-ar"
            placeholder="Answer (Arabic)"
            value={aAr}
            onChange={(e) => setAAr(e.target.value)}
            className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
          />
          <div>
            <button
              type="submit"
              data-testid="add-faq-btn"
              className="px-5 py-2 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase cursor-pointer hover:opacity-85"
            >
              Add FAQ
            </button>
          </div>
        </form>

        <ul className="space-y-3 text-xs">
          {faqs.map((f) => {
            const isEditing = editingFaqId === f.id;
            return (
              <li
                key={f.id}
                className="border-t border-valiente-signal/40 pt-3 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span>
                    {f.question_en} / {f.question_ar}
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (isEditing) {
                          setEditingFaqId(null);
                        } else {
                          setEditingFaqId(f.id);
                          setFaqEditDraft({
                            question_en: f.question_en,
                            question_ar: f.question_ar,
                            answer_en: f.answer_en,
                            answer_ar: f.answer_ar,
                          });
                        }
                      }}
                      className="px-3 py-1 border border-valiente-signal text-valiente-signal uppercase cursor-pointer"
                    >
                      {isEditing ? "Close" : "Edit"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await updateAdminFaq(f.id, { visible: !f.visible });
                        await loadContent();
                      }}
                      className="px-3 py-1 border border-valiente-signal text-valiente-signal uppercase cursor-pointer"
                    >
                      {f.visible ? "Hide" : "Show"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteAdminFaq(f.id);
                        await loadContent();
                      }}
                      className="text-valiente-signal uppercase underline underline-offset-4 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {isEditing && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={faqEditDraft.question_en}
                      onChange={(e) =>
                        setFaqEditDraft((prev) => ({
                          ...prev,
                          question_en: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <input
                      type="text"
                      value={faqEditDraft.question_ar}
                      onChange={(e) =>
                        setFaqEditDraft((prev) => ({
                          ...prev,
                          question_ar: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <input
                      type="text"
                      value={faqEditDraft.answer_en}
                      onChange={(e) =>
                        setFaqEditDraft((prev) => ({
                          ...prev,
                          answer_en: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <input
                      type="text"
                      value={faqEditDraft.answer_ar}
                      onChange={(e) =>
                        setFaqEditDraft((prev) => ({
                          ...prev,
                          answer_ar: e.target.value,
                        }))
                      }
                      className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <div>
                      <button
                        type="button"
                        onClick={() => handleSaveFaqEdit(f.id)}
                        className="px-5 py-2 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase cursor-pointer"
                      >
                        Save FAQ
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
