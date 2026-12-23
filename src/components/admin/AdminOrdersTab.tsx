"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { buildWhatsAppUrl } from "@/lib/contact";
import { buildOrdersCsv, updateAdminOrder } from "@/lib/supabase/admin-crud";
import type { AdminOrderWithReceipt } from "@/lib/supabase/payments";
import type { OrderStatus } from "@/types/database";
import { AdminOrderInvoiceModal } from "./AdminOrderInvoiceModal";

type QueueView = "all" | "requests" | "active" | "closed";

const ORDER_PHASES: Array<{ status: OrderStatus; label: string }> = [
  { status: "new", label: "New" },
  { status: "proof_sent", label: "Proof Sent" },
  { status: "approved", label: "Approved" },
  { status: "in_production", label: "In Production" },
  { status: "ready", label: "Ready" },
  { status: "delivered", label: "Delivered" },
  { status: "cancelled", label: "Cancelled" },
];

const ACTIVE_STATUSES = new Set<OrderStatus>([
  "new",
  "proof_sent",
  "approved",
  "in_production",
  "ready",
]);

interface AdminOrdersTabProps {
  orders: AdminOrderWithReceipt[];
  loading: boolean;
  busyId: string | null;
  onRefresh: () => Promise<void>;
  onConfirmPaid: (orderId: string) => Promise<void>;
  onSendProof: (
    orderId: string,
    orderCode: string,
    file: File | null,
    comment: string
  ) => Promise<void>;
  onTransitionStatus: (
    orderId: string,
    nextStatus: OrderStatus
  ) => Promise<void>;
}

export function AdminOrdersTab({
  orders,
  loading,
  busyId,
  onRefresh,
  onConfirmPaid,
  onSendProof,
  onTransitionStatus,
}: AdminOrdersTabProps) {
  const [queueView, setQueueView] = useState<QueueView>("all");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [proofFiles, setProofFiles] = useState<Record<string, File | null>>({});
  const [proofComments, setProofComments] = useState<Record<string, string>>(
    {}
  );
  const [lastCsv, setLastCsv] = useState<string | null>(null);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState({
    university: "",
    faculty: "",
    batch_year: "",
    address: "",
    notes: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [invoiceOrder, setInvoiceOrder] =
    useState<AdminOrderWithReceipt | null>(null);

  const requestsCount = orders.filter((o) => o.status === "new").length;
  const activeCount = orders.filter((o) => ACTIVE_STATUSES.has(o.status)).length;
  const closedCount = orders.filter(
    (o) => o.status === "delivered" || o.status === "cancelled"
  ).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (queueView === "requests" && o.status !== "new") return false;
      if (queueView === "active" && !ACTIVE_STATUSES.has(o.status)) return false;
      if (
        queueView === "closed" &&
        o.status !== "delivered" &&
        o.status !== "cancelled"
      ) {
        return false;
      }
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.code.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.toLowerCase().includes(q) ||
        o.university.toLowerCase().includes(q) ||
        o.faculty.toLowerCase().includes(q)
      );
    });
  }, [orders, queueView, search, statusFilter]);

  function handleExportCsv() {
    const csv = buildOrdersCsv(filtered);
    setLastCsv(csv);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `batch-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function startEditingOrder(order: AdminOrderWithReceipt) {
    setEditError(null);
    setEditingOrderId(order.id);
    setEditDraft({
      university: order.university ?? "",
      faculty: order.faculty ?? "",
      batch_year: order.batch_year ?? "",
      address: order.address ?? "",
      notes: order.notes ?? "",
    });
  }

  async function saveOrderDetails(orderId: string) {
    setEditError(null);
    setSavingEdit(true);
    const res = await updateAdminOrder(orderId, {
      university: editDraft.university.trim(),
      faculty: editDraft.faculty.trim(),
      batch_year: editDraft.batch_year.trim(),
      address: editDraft.address.trim(),
      notes: editDraft.notes.trim(),
    });
    setSavingEdit(false);
    if (res.error) {
      setEditError(res.error);
      return;
    }
    setEditingOrderId(null);
    await onRefresh();
  }

  return (
    <section className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 className="font-display text-2xl sm:text-4xl tracking-[-0.03em] text-valiente-signal uppercase">
            Orders, Start Batch Requests &amp; Production Phases
          </h2>
          <p className="text-xs text-valiente-signal/80">
            Review incoming Start Batch form submissions, manage active batches,
            verify InstaPay receipts, and advance phases (proof approval gate
            enforced in Postgres).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex items-stretch gap-2 w-full sm:w-auto"
          >
            <input
              type="search"
              inputMode="search"
              enterKeyHint="search"
              placeholder="Search code, name, phone, university..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 min-w-0 min-h-[44px] sm:min-h-0 px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-base md:text-xs"
            />
            <button
              type="submit"
              className="min-h-[44px] min-w-[44px] sm:min-h-0 px-3.5 py-2 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase tracking-[0.06em] cursor-pointer hover:opacity-85 shrink-0"
            >
              Search
            </button>
          </form>
          <select
            aria-label="Filter by phase"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[44px] sm:min-h-0 px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-base md:text-xs"
          >
            <option value="all">All Phases</option>
            {ORDER_PHASES.map((phase) => (
              <option key={phase.status} value={phase.status}>
                {phase.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            data-testid="export-orders-csv"
            onClick={handleExportCsv}
            className="px-4 py-2 border border-valiente-signal text-valiente-signal bg-transparent text-xs uppercase tracking-[0.06em] cursor-pointer hover:opacity-75"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={onRefresh}
            className="px-4 py-2 border border-valiente-signal text-valiente-signal bg-transparent text-xs uppercase tracking-[0.06em] cursor-pointer hover:opacity-75"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Queue View Switcher */}
      <div className="flex flex-wrap gap-2 border-y border-valiente-signal py-3">
        {(
          [
            ["all", `All Batches (${orders.length})`],
            ["requests", `Start Batch Requests (${requestsCount})`],
            ["active", `Working On (${activeCount})`],
            ["closed", `Delivered / Cancelled (${closedCount})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            data-testid={`orders-queue-${key}`}
            onClick={() => setQueueView(key)}
            className={`px-4 py-1.5 border border-valiente-signal text-xs uppercase tracking-[0.06em] cursor-pointer transition-opacity ${
              queueView === key
                ? "bg-valiente-signal text-valiente-canvas"
                : "bg-transparent text-valiente-signal hover:opacity-75"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {editError && (
        <p
          role="alert"
          className="text-xs text-valiente-signal border-s-2 border-valiente-signal ps-3"
        >
          {editError}
        </p>
      )}

      {lastCsv && (
        <pre
          data-testid="exported-csv-preview"
          className="border border-valiente-signal p-3 text-[11px] overflow-x-auto text-valiente-signal"
        >
          {lastCsv}
        </pre>
      )}

      {loading ? (
        <div className="border-t border-valiente-signal py-8 text-xs text-valiente-signal">
          Loading orders...
        </div>
      ) : filtered.length === 0 ? (
        <div className="border-t border-valiente-signal py-8 text-xs text-valiente-signal">
          No matching orders in this queue.
        </div>
      ) : (
        <div className="space-y-8">
          {filtered.map((order) => {
            const balanceDue = Math.max(
              0,
              Number(order.total_egp) - Number(order.deposit_due_egp)
            );
            const items = order.items ?? [];
            const sizes = order.sizes ?? [];
            const proofs = order.proofs ?? [];
            const isEditing = editingOrderId === order.id;

            return (
              <article
                key={order.id}
                data-testid={`admin-order-${order.code}`}
                className="border-t-2 border-valiente-signal pt-6 space-y-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        dir="ltr"
                        className="text-2xl font-display tracking-[-0.04em] text-valiente-signal"
                      >
                        {order.code}
                      </span>
                      <span
                        data-testid={`admin-order-status-${order.code}`}
                        className="px-3 py-1 border border-valiente-signal text-valiente-signal text-xs uppercase"
                      >
                        {order.status}
                      </span>
                      <span
                        data-testid={`admin-paid-status-${order.code}`}
                        className={`px-3 py-1 border border-valiente-signal text-xs uppercase ${
                          order.paid_status === "paid"
                            ? "bg-valiente-signal text-valiente-canvas"
                            : "bg-transparent text-valiente-signal"
                        }`}
                      >
                        {order.paid_status}
                      </span>
                      {order.status === "new" && (
                        <span className="px-2.5 py-1 border border-valiente-signal text-[11px] uppercase">
                          Start Batch Request
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-valiente-signal">
                      {order.customer_name} ·{" "}
                      <span dir="ltr">{order.customer_phone}</span>
                      {order.university ? ` · ${order.university}` : ""}
                      {order.faculty ? ` (${order.faculty})` : ""}
                      {order.batch_year ? ` · ${order.batch_year}` : ""}
                    </p>
                    <p className="text-xs text-valiente-signal/85">
                      Total: LE {order.total_egp} · Deposit due (
                      {order.deposit_percent}%): LE {order.deposit_due_egp} ·
                      Balance: LE {balanceDue}
                    </p>
                    {(order.address || order.notes) && (
                      <p className="text-xs text-valiente-signal/80">
                        {order.address ? `Address: ${order.address}` : ""}
                        {order.address && order.notes ? " · " : ""}
                        {order.notes ? `Notes: ${order.notes}` : ""}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                      <a
                        href={buildWhatsAppUrl(order.customer_phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 border border-valiente-signal text-valiente-signal hover:opacity-75"
                      >
                        WhatsApp Student
                      </a>
                      {order.design_signed_url && (
                        <a
                          href={order.design_signed_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 border border-valiente-signal text-valiente-signal hover:opacity-75"
                        >
                          View Submitted Artwork
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          isEditing
                            ? setEditingOrderId(null)
                            : startEditingOrder(order)
                        }
                        className="px-3 py-1 border border-valiente-signal text-valiente-signal cursor-pointer hover:opacity-75"
                      >
                        {isEditing ? "Close Edit" : "Edit Batch Details"}
                      </button>
                      <button
                        type="button"
                        data-testid={`print-invoice-${order.code}`}
                        onClick={() => setInvoiceOrder(order)}
                        className="px-3 py-1 border border-valiente-signal bg-valiente-signal text-valiente-canvas cursor-pointer hover:opacity-85"
                      >
                        Print Invoice
                      </button>
                    </div>
                  </div>

                  {/* Receipt & Payment Confirmation */}
                  <div className="flex flex-wrap items-center gap-3">
                    {order.receipt_signed_url ? (
                      <a
                        href={order.receipt_signed_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 border border-valiente-signal p-1.5"
                      >
                        <div className="bg-valiente-midnight p-1">
                          <Image
                            src={order.receipt_signed_url}
                            alt={`Receipt for ${order.code}`}
                            width={56}
                            height={56}
                            unoptimized
                            className="w-14 h-14 object-cover"
                          />
                        </div>
                        <span className="text-xs uppercase text-valiente-signal px-2">
                          View Receipt
                        </span>
                      </a>
                    ) : (
                      <span className="text-xs text-valiente-signal/65">
                        No receipt uploaded
                      </span>
                    )}

                    {order.paid_status !== "paid" && (
                      <button
                        type="button"
                        data-testid={`confirm-paid-${order.code}`}
                        disabled={busyId === order.id}
                        onClick={() => onConfirmPaid(order.id)}
                        className="px-5 py-2 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase tracking-[0.06em] cursor-pointer hover:opacity-85 disabled:opacity-50"
                      >
                        {busyId === order.id
                          ? "Confirming..."
                          : "Confirm InstaPay Paid"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Items, Sizes & Proof History */}
                {(items.length > 0 || sizes.length > 0 || proofs.length > 0) && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-valiente-signal/40 pt-4 text-xs">
                    <div className="space-y-1">
                      <p className="text-[11px] tracking-[0.06em] text-valiente-signal/75">
                        Items ({items.length})
                      </p>
                      {items.length === 0 ? (
                        <p className="text-valiente-signal/65">No line items</p>
                      ) : (
                        items.map((it) => (
                          <p key={it.id}>
                            {it.product_name_snapshot_en} · {it.size} × {it.qty}{" "}
                            (LE {it.unit_price_egp})
                          </p>
                        ))
                      )}
                    </div>

                    <div className="space-y-1">
                      <p className="text-[11px] tracking-[0.06em] text-valiente-signal/75">
                        Size Sheet ({sizes.length} entries)
                      </p>
                      {sizes.length === 0 ? (
                        <p className="text-valiente-signal/65">
                          No classmate sizes submitted yet
                        </p>
                      ) : (
                        <div className="max-h-24 overflow-y-auto space-y-0.5">
                          {sizes.map((s) => (
                            <p key={s.id}>
                              {s.name} — {s.size} × {s.qty}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <p className="text-[11px] tracking-[0.06em] text-valiente-signal/75">
                        Proof History ({proofs.length})
                      </p>
                      {proofs.length === 0 ? (
                        <p className="text-valiente-signal/65">
                          No proofs sent yet
                        </p>
                      ) : (
                        proofs.slice(0, 3).map((pr) => (
                          <p key={pr.id}>
                            {pr.status}
                            {pr.comment ? ` · ${pr.comment}` : ""}
                            {pr.customer_comment
                              ? ` · Student: ${pr.customer_comment}`
                              : ""}
                          </p>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* Inline Batch Details Editor */}
                {isEditing && (
                  <div className="border-t border-valiente-signal pt-4 space-y-3">
                    <p className="text-[11px] tracking-[0.06em] uppercase">
                      Edit Batch Request Details
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="University"
                        value={editDraft.university}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            university: e.target.value,
                          }))
                        }
                        className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Faculty"
                        value={editDraft.faculty}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            faculty: e.target.value,
                          }))
                        }
                        className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Batch Year"
                        value={editDraft.batch_year}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            batch_year: e.target.value,
                          }))
                        }
                        className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Delivery Address"
                        value={editDraft.address}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            address: e.target.value,
                          }))
                        }
                        className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs sm:col-span-2"
                      />
                      <input
                        type="text"
                        placeholder="Notes"
                        value={editDraft.notes}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            notes: e.target.value,
                          }))
                        }
                        className="px-3 py-2 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={() => saveOrderDetails(order.id)}
                        className="px-5 py-2 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase cursor-pointer disabled:opacity-50"
                      >
                        {savingEdit ? "Saving..." : "Save Batch Details"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingOrderId(null)}
                        className="px-4 py-2 border border-valiente-signal text-valiente-signal text-xs uppercase cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Proof Upload & Full 7-Phase State Controls */}
                <div className="border-t border-valiente-signal/40 pt-4 space-y-4">
                  <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
                    <div className="flex-1">
                      <label
                        htmlFor={`proof-file-${order.code}`}
                        className="block text-[11px] uppercase tracking-[0.06em] text-valiente-signal mb-1"
                      >
                        Upload Mockup / Design Proof
                      </label>
                      <input
                        id={`proof-file-${order.code}`}
                        data-testid={`proof-file-${order.code}`}
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,.svg,.pdf"
                        onChange={(e) =>
                          setProofFiles((prev) => ({
                            ...prev,
                            [order.id]: e.target.files?.[0] ?? null,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                      />
                    </div>
                    <input
                      type="text"
                      data-testid={`proof-comment-${order.code}`}
                      placeholder="Proof note"
                      value={proofComments[order.id] ?? ""}
                      onChange={(e) =>
                        setProofComments((prev) => ({
                          ...prev,
                          [order.id]: e.target.value,
                        }))
                      }
                      className="px-3 py-1.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                    />
                    <button
                      type="button"
                      data-testid={`send-proof-${order.code}`}
                      disabled={busyId === order.id}
                      onClick={async () => {
                        await onSendProof(
                          order.id,
                          order.code,
                          proofFiles[order.id] ?? null,
                          proofComments[order.id] ?? ""
                        );
                        setProofFiles((prev) => ({ ...prev, [order.id]: null }));
                        setProofComments((prev) => ({
                          ...prev,
                          [order.id]: "",
                        }));
                      }}
                      className="px-5 py-2 border border-valiente-signal text-valiente-signal bg-transparent text-xs uppercase tracking-[0.06em] cursor-pointer hover:opacity-75 disabled:opacity-50"
                    >
                      Send Proof
                    </button>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] uppercase tracking-[0.06em] text-valiente-signal/80">
                      Update Order Phase (Server-Enforced Approval Gate)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {ORDER_PHASES.map((phase) => {
                        const isCurrent = order.status === phase.status;
                        const testId =
                          phase.status === "in_production"
                            ? `move-in-production-${order.code}`
                            : `phase-${phase.status}-${order.code}`;
                        return (
                          <button
                            key={phase.status}
                            type="button"
                            data-testid={testId}
                            disabled={busyId === order.id}
                            onClick={() =>
                              onTransitionStatus(order.id, phase.status)
                            }
                            className={`px-3.5 py-2 border border-valiente-signal text-xs uppercase tracking-[0.06em] cursor-pointer transition-opacity disabled:opacity-50 ${
                              isCurrent
                                ? "bg-valiente-signal text-valiente-canvas"
                                : "bg-transparent text-valiente-signal hover:opacity-75"
                            }`}
                          >
                            {phase.status === "in_production"
                              ? "Move to In Production"
                              : phase.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {invoiceOrder && (
        <AdminOrderInvoiceModal
          order={invoiceOrder}
          onClose={() => setInvoiceOrder(null)}
        />
      )}
    </section>
  );
}
