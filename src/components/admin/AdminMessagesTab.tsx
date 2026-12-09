"use client";

import React, { useCallback, useEffect, useState } from "react";
import { buildWhatsAppUrl } from "@/lib/contact";
import {
  fetchAdminMessages,
  updateMessageStatus,
} from "@/lib/supabase/admin-crud";
import type { ContactMessage, MessageStatus } from "@/types/database";

export function AdminMessagesTab() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    const res = await fetchAdminMessages();
    if (res.error) setError(res.error);
    setMessages(res.data);
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadMessages();
    });
  }, [loadMessages]);

  return (
    <section className="space-y-6">
      <h2 className="font-display text-2xl sm:text-4xl tracking-[-0.03em] text-valiente-signal uppercase">
        Messages Inbox
      </h2>
      {error && (
        <p
          role="alert"
          className="text-xs text-valiente-signal border-s-2 border-valiente-signal ps-3"
        >
          {error}
        </p>
      )}
      {messages.length === 0 ? (
        <div className="border-t border-valiente-signal py-8 text-xs text-valiente-signal">
          No customer messages yet.
        </div>
      ) : (
        <div className="space-y-5">
          {messages.map((msg) => {
            const hasPhone = Boolean(msg.phone.replace(/[^0-9]/g, ""));
            return (
              <div
                key={msg.id}
                data-testid={`admin-message-${msg.id}`}
                className="border-t border-valiente-signal pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <p className="text-base text-valiente-signal">
                    {msg.name} · {msg.phone}
                  </p>
                  <p className="text-xs sm:text-sm text-valiente-signal/85">
                    {msg.text}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={msg.status}
                    onChange={async (e) => {
                      await updateMessageStatus(
                        msg.id,
                        e.target.value as MessageStatus
                      );
                      await loadMessages();
                    }}
                    className="px-3 py-1.5 border border-valiente-signal bg-valiente-canvas text-valiente-signal text-xs"
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>

                  {hasPhone && (
                    <a
                      href={buildWhatsAppUrl(msg.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-1.5 border border-valiente-signal bg-valiente-signal text-valiente-canvas text-xs uppercase tracking-[0.06em] hover:opacity-85"
                    >
                      Reply via WhatsApp
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
