import {
  DEFAULT_PRODUCT_IMAGE,
  DELIVERY_POLICY_IMAGE,
  GALLERY_SLOT_IMAGES,
  PRODUCT_GALLERY_IMAGES,
  PRODUCT_SLOT_IMAGES,
  REFUND_POLICY_IMAGE,
  SIZE_GUIDE_SLOT_IMAGES,
} from "./manifest.generated";

export {
  DEFAULT_PRODUCT_IMAGE,
  DELIVERY_POLICY_IMAGE,
  GALLERY_SLOT_IMAGES,
  PRODUCT_GALLERY_IMAGES,
  PRODUCT_SLOT_IMAGES,
  REFUND_POLICY_IMAGE,
  SIZE_GUIDE_SLOT_IMAGES,
};

export const WHITE_OLIVE_PLACEHOLDER_PATH =
  "/images/placeholders/ringer-tee-white-olive-placeholder-clean.jpg";

export const CURATED_GALLERY_BATCH_IMAGES: string[] = [
  "/images/gallery/batch-01.jpg",
  "/images/gallery/batch-02.jpg",
  "/images/gallery/batch-04.jpg",
];

export const CURATED_PRODUCT_GALLERIES: Record<string, string[]> = {
  "blue-striped-shirt": [
    "/images/products/blue-striped-shirt.jpg",
    "/images/products/blue-striped-shirt-2.jpg",
  ],
  "brown-white-ringer-t-shirt": [
    "/images/products/brown-white-ringer-t-shirt.jpg",
    "/images/products/brown-white-ringer-t-shirt-2.jpg",
  ],
  "fw25-hoodie-set-black": [
    "/images/products/fw25-hoodie-set-black.jpg",
    "/images/products/fw25-hoodie-set-black-2.jpg",
  ],
  "fw25-hoodie-set-brown": [
    "/images/products/fw25-hoodie-set-brown.jpg",
  ],
  "white-olive-ringer-t-shirt": [
    "/images/products/white-olive-ringer-t-shirt.jpg",
    WHITE_OLIVE_PLACEHOLDER_PATH,
  ],
};

const REMOVED_PRODUCT_IMAGE_PATHS = new Set<string>([
  "/images/products/blue-striped-shirt-3.jpg",
  "/images/products/blue-striped-shirt-4.jpg",
  "/images/products/fw25-hoodie-set-black-3.jpg",
  "/images/products/fw25-hoodie-set-black-4.jpg",
]);

export function isPlaceholderImagePath(src: string): boolean {
  return src.includes("/placeholders/") || src.includes("placeholder");
}

/**
 * Resolves a product cover image so every card always renders a verified non-empty
 * image. Automatically upgrades stale `.svg` slot paths from Supabase to synced `.jpg`/`.webp`.
 */
export function resolveProductImage(
  slug: string,
  imagePaths?: string[] | null
): string {
  const slotPath =
    CURATED_PRODUCT_GALLERIES[slug]?.[0] ??
    PRODUCT_SLOT_IMAGES[slug] ??
    DEFAULT_PRODUCT_IMAGE;
  const dbPath = imagePaths?.[0]?.trim();

  if (dbPath) {
    const svgSlotPath = `/images/products/${slug}.svg`;
    if (dbPath === svgSlotPath && slotPath !== svgSlotPath) {
      return slotPath;
    }
    if (REMOVED_PRODUCT_IMAGE_PATHS.has(dbPath)) {
      return slotPath;
    }
    if (dbPath === "/images/products/white-olive-ringer-t-shirt-2.jpg") {
      return WHITE_OLIVE_PLACEHOLDER_PATH;
    }
    return dbPath;
  }

  return slotPath;
}

/**
 * Resolves the full ordered image gallery for a product detail page.
 * Overrides seeded/default `/images/products/<slug>*` DB paths with the curated
 * Valiente gallery, while preserving custom owner-uploaded URLs (with removed
 * slots filtered out and the white-olive second photo mapped to its placeholder).
 */
export function resolveProductGallery(
  slug: string,
  imagePaths?: string[] | null
): string[] {
  const slotGallery = CURATED_PRODUCT_GALLERIES[slug] ??
    PRODUCT_GALLERY_IMAGES[slug] ?? [
      PRODUCT_SLOT_IMAGES[slug] ?? DEFAULT_PRODUCT_IMAGE,
    ];
  const cleanDb = (imagePaths ?? []).map((p) => p.trim()).filter(Boolean);

  if (cleanDb.length > 0) {
    const isSeededOrSvgDefault = cleanDb.every((p) =>
      p.startsWith(`/images/products/${slug}`)
    );
    if (isSeededOrSvgDefault && slotGallery.length > 0) {
      return slotGallery;
    }

    const mapped = cleanDb
      .filter((p) => !REMOVED_PRODUCT_IMAGE_PATHS.has(p))
      .map((p) =>
        p === "/images/products/white-olive-ringer-t-shirt-2.jpg"
          ? WHITE_OLIVE_PLACEHOLDER_PATH
          : p
      );

    return mapped.length > 0 ? mapped : slotGallery;
  }

  return slotGallery;
}
