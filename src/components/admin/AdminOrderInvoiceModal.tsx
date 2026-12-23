"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { OWNER_WHATSAPP_DISPLAY } from "@/lib/contact";
import type { AdminOrderWithReceipt } from "@/lib/supabase/payments";

interface AdminOrderInvoiceModalProps {
  order: AdminOrderWithReceipt;
  onClose: () => void;
}

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toISOString().slice(0, 10);
}

function formatStatusLabel(raw: string): string {
  return raw.replace(/_/g, " ").toUpperCase();
}

export function AdminOrderInvoiceModal({
  order,
  onClose,
}: AdminOrderInvoiceModalProps) {
  useEffect(() => {
    document.body.classList.add("valiente-invoice-open");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("valiente-invoice-open");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const items = order.items ?? [];
  const sizes = order.sizes ?? [];
  const totalEgp = Number(order.total_egp || 0);
  const depositDueEgp = Number(order.deposit_due_egp || 0);
  const balanceDueEgp = Math.max(0, totalEgp - depositDueEgp);

  // Aggregate size counts (e.g. S: 4, M: 8, L: 6)
  const sizeTally = new Map<string, number>();
  let totalSizePieces = 0;
  for (const entry of sizes) {
    const key = entry.size.trim().toUpperCase() || "—";
    const qty = Number(entry.qty || 1);
    sizeTally.set(key, (sizeTally.get(key) ?? 0) + qty);
    totalSizePieces += qty;
  }

  const content = (
    <div
      data-testid="invoice-preview-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice for order ${order.code}`}
      className="fixed inset-0 z-50 valiente-drawer-height overflow-y-auto bg-valiente-canvas text-valiente-signal px-4 sm:px-8 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]"
    >
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Action Bar (hidden when printing) */}
        <div className="print-hidden flex flex-wrap items-center justify-between gap-4 border-b border-valiente-signal pb-4">
          <span className="text-xs uppercase tracking-[0.08em] text-valiente-signal">
            Print-Ready Invoice · {order.code}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-testid="invoice-print-btn"
              onClick={() => window.print()}
              className="min-h-[44px] px-6 py-2.5 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase tracking-[0.08em] cursor-pointer hover:opacity-85"
            >
              Print / Save as PDF
            </button>
            <button
              type="button"
              data-testid="invoice-close-btn"
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] px-5 py-2.5 border border-valiente-signal text-valiente-signal bg-transparent text-xs uppercase tracking-[0.08em] cursor-pointer hover:opacity-75"
            >
              Close
            </button>
          </div>
        </div>

        {/* Printable Invoice Document */}
        <article
          data-testid="invoice-sheet"
          className="border border-valiente-signal bg-valiente-canvas text-valiente-signal p-6 sm:p-10 space-y-8"
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-valiente-signal pb-6">
            <div className="space-y-2">
              <span className="block font-brand-wordmark text-4xl sm:text-5xl leading-none text-valiente-signal">
                BATCH
              </span>
              <p className="text-[11px] tracking-[0.08em] text-valiente-signal">
                Cairo Senior Drops · Bespoke Batches
              </p>
              <p className="text-[11px] tracking-[0.04em] text-valiente-signal/85">
                WhatsApp: {OWNER_WHATSAPP_DISPLAY} · batchh.abdullahzidan.me
              </p>
            </div>

            <div className="sm:text-end space-y-1.5">
              <h2 className="font-display text-3xl sm:text-4xl leading-none tracking-[-0.04em] text-valiente-signal uppercase">
                Invoice
              </h2>
              <p className="font-hero-statement text-lg text-valiente-signal">
                {order.code}
              </p>
              <p className="text-[11px] tracking-[0.06em] text-valiente-signal/85">
                Date: {formatDate(order.created_at)}
              </p>
              <p className="text-[11px] tracking-[0.06em] text-valiente-signal">
                Phase: {formatStatusLabel(order.status)}
              </p>
              <p className="text-[11px] tracking-[0.06em] text-valiente-signal">
                InstaPay Status: {formatStatusLabel(order.paid_status)}
                {order.paid_confirmed_at
                  ? ` (${formatDate(order.paid_confirmed_at)})`
                  : ""}
              </p>
            </div>
          </div>

          {/* Customer & University Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-b border-valiente-signal pb-6 text-xs">
            <div className="space-y-1.5">
              <p className="text-[11px] tracking-[0.08em] text-valiente-signal/75">
                Billed To
              </p>
              <p className="text-sm text-valiente-signal">
                {order.customer_name}
              </p>
              <p className="text-valiente-signal/90">
                Phone: {order.customer_phone}
              </p>
              {order.address && (
                <p className="text-valiente-signal/85">
                  Address: {order.address}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] tracking-[0.08em] text-valiente-signal/75">
                Batch &amp; University Details
              </p>
              <p className="text-sm text-valiente-signal">
                {order.university || "University TBD"}
                {order.faculty ? ` — ${order.faculty}` : ""}
              </p>
              {order.batch_year && (
                <p className="text-valiente-signal/90">
                  Batch Year: {order.batch_year}
                </p>
              )}
              {order.notes && (
                <p className="text-valiente-signal/85">Notes: {order.notes}</p>
              )}
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-3">
            <h3 className="text-xs tracking-[0.08em] uppercase text-valiente-signal">
              Line Items
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse border border-valiente-signal">
                <thead>
                  <tr className="border-b border-valiente-signal text-valiente-signal uppercase">
                    <th className="p-3 text-start">Item</th>
                    <th className="p-3 text-start">Size</th>
                    <th className="p-3 text-end">Qty</th>
                    <th className="p-3 text-end">Unit (EGP)</th>
                    <th className="p-3 text-end">Amount (EGP)</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length > 0 ? (
                    items.map((item) => {
                      const lineTotal =
                        Number(item.qty || 0) * Number(item.unit_price_egp || 0);
                      return (
                        <tr
                          key={item.id}
                          className="border-b border-valiente-signal/40 last:border-b-0"
                        >
                          <td className="p-3 text-valiente-signal">
                            {item.product_name_snapshot_en}
                          </td>
                          <td className="p-3 text-valiente-signal">
                            {item.size || "—"}
                          </td>
                          <td className="p-3 text-end text-valiente-signal">
                            {item.qty}
                          </td>
                          <td className="p-3 text-end text-valiente-signal">
                            LE {item.unit_price_egp}
                          </td>
                          <td className="p-3 text-end text-valiente-signal">
                            LE {lineTotal}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td className="p-3 text-valiente-signal">
                        Bespoke Batch Order ({order.code})
                      </td>
                      <td className="p-3 text-valiente-signal">Batch</td>
                      <td className="p-3 text-end text-valiente-signal">
                        {totalSizePieces || 1}
                      </td>
                      <td className="p-3 text-end text-valiente-signal">—</td>
                      <td className="p-3 text-end text-valiente-signal">
                        LE {totalEgp}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Size Breakdown */}
          <div className="space-y-3 border-t border-valiente-signal pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs tracking-[0.08em] uppercase text-valiente-signal">
                Size Breakdown ({totalSizePieces} pcs across {sizes.length}{" "}
                entries)
              </h3>
              {sizeTally.size > 0 && (
                <div className="flex flex-wrap gap-2 text-[11px]">
                  {Array.from(sizeTally.entries()).map(([sz, count]) => (
                    <span
                      key={sz}
                      className="px-2.5 py-1 border border-valiente-signal text-valiente-signal"
                    >
                      {sz}: {count}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {sizes.length === 0 ? (
              <p className="text-xs text-valiente-signal/75">
                No individual classmate size entries recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse border border-valiente-signal">
                  <thead>
                    <tr className="border-b border-valiente-signal uppercase">
                      <th className="p-2.5 text-start">Student</th>
                      <th className="p-2.5 text-start">Size</th>
                      <th className="p-2.5 text-end">Qty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sizes.map((entry) => (
                      <tr
                        key={entry.id}
                        className="border-b border-valiente-signal/35 last:border-b-0"
                      >
                        <td className="p-2.5">{entry.name}</td>
                        <td className="p-2.5">{entry.size}</td>
                        <td className="p-2.5 text-end">{entry.qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Totals & InstaPay Payment Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-valiente-signal pt-6 items-start">
            <div className="space-y-2 text-xs">
              <p className="text-[11px] tracking-[0.08em] text-valiente-signal/75">
                Payment Method &amp; Gate
              </p>
              <p className="text-valiente-signal">
                Payment Method: InstaPay Only
              </p>
              <p className="text-valiente-signal">
                Payment Status: {formatStatusLabel(order.paid_status)}
              </p>
              {order.discount_code && (
                <p className="text-valiente-signal">
                  Discount Code: {order.discount_code} ({order.discount_percent}
                  % off)
                </p>
              )}
            </div>

            <div className="border border-valiente-signal p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span>Order Total</span>
                <span className="font-hero-statement text-base">
                  LE {totalEgp}
                </span>
              </div>
              <div className="flex justify-between border-t border-valiente-signal/40 pt-2">
                <span>Deposit Due ({order.deposit_percent}%)</span>
                <span className="font-hero-statement text-base">
                  LE {depositDueEgp}
                </span>
              </div>
              <div className="flex justify-between border-t border-valiente-signal pt-2">
                <span>Balance Due</span>
                <span className="font-hero-statement text-lg">
                  LE {balanceDueEgp}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <p className="border-t border-valiente-signal pt-4 text-[11px] tracking-[0.04em] text-valiente-signal/80">
            Bespoke senior merch order — production starts only after customer
            approves the design proof. Payments accepted via InstaPay only.
          </p>
        </article>
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(content, document.body);
}
