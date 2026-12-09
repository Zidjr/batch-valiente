"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import { AdminContentTab } from "@/components/admin/AdminContentTab";
import { AdminMessagesTab } from "@/components/admin/AdminMessagesTab";
import { AdminOrdersTab } from "@/components/admin/AdminOrdersTab";
import { AdminProductsTab } from "@/components/admin/AdminProductsTab";
import { AdminSettingsTab } from "@/components/admin/AdminSettingsTab";
import {
  adminConfirmPayment,
  fetchAdminOrdersWithReceipts,
  type AdminOrderWithReceipt,
} from "@/lib/supabase/payments";
import {
  adminTransitionOrderStatus,
  adminUploadAndSendProof,
} from "@/lib/supabase/proofs";
import type { OrderStatus } from "@/types/database";

type AdminTab = "orders" | "products" | "content" | "messages" | "settings";

function AdminControlRoom({
  email,
  onSignOut,
}: {
  email: string;
  onSignOut: () => Promise<void>;
}) {
  const [activeTab, setActiveTab] = useState<AdminTab>("orders");
  const [orders, setOrders] = useState<AdminOrderWithReceipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [proofGateError, setProofGateError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const res = await fetchAdminOrdersWithReceipts();
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setError(null);
    setOrders(res.data);
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadOrders();
    });
  }, [loadOrders]);

  async function handleConfirmPaid(orderId: string) {
    setError(null);
    setProofGateError(null);
    setBusyId(orderId);
    const res = await adminConfirmPayment(orderId);
    setBusyId(null);
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadOrders();
  }

  async function handleSendProof(
    orderId: string,
    orderCode: string,
    file: File | null,
    comment: string
  ) {
    setError(null);
    setProofGateError(null);
    if (!file) {
      setError(`Select a proof file for ${orderCode} first.`);
      return;
    }
    setBusyId(orderId);
    const res = await adminUploadAndSendProof(orderId, orderCode, file, comment);
    setBusyId(null);
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadOrders();
  }

  async function handleTransitionStatus(
    orderId: string,
    nextStatus: OrderStatus
  ) {
    setError(null);
    setProofGateError(null);
    setBusyId(orderId);
    const res = await adminTransitionOrderStatus(orderId, nextStatus);
    setBusyId(null);
    if (res.error) {
      setProofGateError(res.error);
      return;
    }
    await loadOrders();
  }

  const paidRevenueEgp = orders
    .filter((o) => o.paid_status === "paid")
    .reduce((sum, o) => sum + Number(o.total_egp || 0), 0);
  const newRequestsCount = orders.filter((o) => o.status === "new").length;
  const workingOnCount = orders.filter((o) =>
    ["new", "proof_sent", "approved", "in_production", "ready"].includes(
      o.status
    )
  ).length;
  const awaitingCount = orders.filter(
    (o) => o.paid_status === "awaiting_verification"
  ).length;
  const inProductionCount = orders.filter(
    (o) => o.status === "in_production"
  ).length;

  return (
    <main className="w-full flex-1 bg-valiente-canvas text-valiente-signal">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-valiente-signal pb-8">
          <div className="space-y-2">
            <span className="block font-brand-wordmark text-2xl sm:text-3xl leading-none text-valiente-signal">
              BATCH
            </span>
            <p className="text-[11px] uppercase tracking-[0.08em] text-valiente-signal">
              Server-Verified Admin Session · Postgres RLS Active
            </p>
            <h1 className="font-display text-4xl sm:text-6xl leading-[0.88] tracking-[-0.04em] uppercase text-valiente-signal">
              Admin Control Room
            </h1>
            <p
              data-testid="admin-verified-email"
              className="text-xs text-valiente-signal/85"
            >
              Signed in as {email}
            </p>
          </div>

          <button
            type="button"
            data-testid="admin-signout"
            onClick={onSignOut}
            className="px-6 py-2.5 border border-valiente-signal text-valiente-signal bg-transparent text-xs uppercase tracking-[0.08em] cursor-pointer hover:opacity-75 transition-opacity self-start sm:self-auto"
          >
            Sign Out
          </button>
        </div>

        {/* Editorial KPI Strip (cardless hairline dividers, Inter metrics) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          <div className="border-t border-valiente-signal pt-4 space-y-1">
            <p className="text-[11px] uppercase tracking-[0.06em] text-valiente-signal/80">
              Total Orders
            </p>
            <p className="font-hero-statement text-3xl text-valiente-signal">
              {orders.length}
            </p>
          </div>
          <div className="border-t border-valiente-signal pt-4 space-y-1">
            <p className="text-[11px] uppercase tracking-[0.06em] text-valiente-signal/80">
              Start Requests
            </p>
            <p className="font-hero-statement text-3xl text-valiente-signal">
              {newRequestsCount}
            </p>
          </div>
          <div className="border-t border-valiente-signal pt-4 space-y-1">
            <p className="text-[11px] uppercase tracking-[0.06em] text-valiente-signal/80">
              Working On
            </p>
            <p className="font-hero-statement text-3xl text-valiente-signal">
              {workingOnCount}
            </p>
          </div>
          <div className="border-t border-valiente-signal pt-4 space-y-1">
            <p className="text-[11px] uppercase tracking-[0.06em] text-valiente-signal/80">
              Paid Revenue
            </p>
            <p
              data-testid="dashboard-paid-revenue"
              className="font-hero-statement text-3xl text-valiente-signal"
            >
              LE {paidRevenueEgp}
            </p>
          </div>
          <div className="border-t border-valiente-signal pt-4 space-y-1">
            <p className="text-[11px] uppercase tracking-[0.06em] text-valiente-signal/80">
              Awaiting Payment
            </p>
            <p className="font-hero-statement text-3xl text-valiente-signal">
              {awaitingCount}
            </p>
          </div>
          <div className="border-t border-valiente-signal pt-4 space-y-1">
            <p className="text-[11px] uppercase tracking-[0.06em] text-valiente-signal/80">
              In Production
            </p>
            <p className="font-hero-statement text-3xl text-valiente-signal">
              {inProductionCount}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Admin sections"
          className="flex flex-wrap gap-2 border-y border-valiente-signal py-4"
        >
          {(
            [
              ["orders", "Orders & Batches"],
              ["products", "Products & Pricing"],
              ["content", "Past Batches & Content"],
              ["messages", "Messages"],
              ["settings", "Settings"],
            ] as const
          ).map(([tabKey, label]) => (
            <button
              key={tabKey}
              type="button"
              role="tab"
              aria-selected={activeTab === tabKey}
              data-testid={`admin-tab-${tabKey}`}
              onClick={() => setActiveTab(tabKey)}
              className={`px-5 py-2.5 border border-valiente-signal text-xs uppercase tracking-[0.08em] cursor-pointer transition-opacity ${
                activeTab === tabKey
                  ? "bg-valiente-signal text-valiente-canvas"
                  : "bg-transparent text-valiente-signal hover:opacity-75"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <p
            role="alert"
            className="text-xs text-valiente-signal border-s-2 border-valiente-signal ps-3"
          >
            {error}
          </p>
        )}

        {proofGateError && (
          <div
            data-testid="proof-gate-error"
            role="alert"
            className="border-2 border-valiente-signal p-4 text-xs sm:text-sm text-valiente-signal"
          >
            {proofGateError}
          </div>
        )}

        {activeTab === "orders" && (
          <AdminOrdersTab
            orders={orders}
            loading={loading}
            busyId={busyId}
            onRefresh={loadOrders}
            onConfirmPaid={handleConfirmPaid}
            onSendProof={handleSendProof}
            onTransitionStatus={handleTransitionStatus}
          />
        )}
        {activeTab === "products" && <AdminProductsTab />}
        {activeTab === "content" && <AdminContentTab />}
        {activeTab === "messages" && <AdminMessagesTab />}
        {activeTab === "settings" && <AdminSettingsTab />}
      </div>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminGate>
      {({ email, onSignOut }) => (
        <AdminControlRoom email={email} onSignOut={onSignOut} />
      )}
    </AdminGate>
  );
}
