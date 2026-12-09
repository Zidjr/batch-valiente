export const OWNER_WHATSAPP_NUMBER = "201222696632";
export const OWNER_WHATSAPP_DISPLAY = "+20 122 269 6632";

export function normalizeWhatsAppDigits(raw?: string | null): string {
  const digits = (raw ?? "").replace(/[^0-9]/g, "");
  if (!digits) return OWNER_WHATSAPP_NUMBER;
  if (digits.startsWith("0") && digits.length === 11) {
    return `20${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppUrl(raw?: string | null): string {
  return `https://wa.me/${normalizeWhatsAppDigits(raw)}`;
}
