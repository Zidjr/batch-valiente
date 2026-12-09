import {
  PAST_BATCHES_VIDEO_SLOTS,
  PRODUCT_VIDEO_SLOTS,
  type ProductVideoSlotItem,
  type VideoSlotItem,
} from "./manifest.generated";

export {
  PAST_BATCHES_VIDEO_SLOTS,
  PRODUCT_VIDEO_SLOTS,
  type ProductVideoSlotItem,
  type VideoSlotItem,
};

export function getProductVideoSlot(
  slug: string
): ProductVideoSlotItem | null {
  return PRODUCT_VIDEO_SLOTS.find((item) => item.slug === slug) ?? null;
}
