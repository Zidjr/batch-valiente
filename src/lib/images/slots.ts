import {
  DEFAULT_PRODUCT_IMAGE as RAW_DEFAULT_PRODUCT_IMAGE,
  DELIVERY_POLICY_IMAGE as RAW_DELIVERY_POLICY_IMAGE,
  GALLERY_SLOT_IMAGES as RAW_GALLERY_SLOT_IMAGES,
  PRODUCT_GALLERY_IMAGES as RAW_PRODUCT_GALLERY_IMAGES,
  PRODUCT_SLOT_IMAGES as RAW_PRODUCT_SLOT_IMAGES,
  REFUND_POLICY_IMAGE as RAW_REFUND_POLICY_IMAGE,
  SIZE_GUIDE_SLOT_IMAGES as RAW_SIZE_GUIDE_SLOT_IMAGES,
} from "./manifest.generated";
import { withBasePath } from "@/lib/basePath";

export const DEFAULT_PRODUCT_IMAGE = withBasePath(RAW_DEFAULT_PRODUCT_IMAGE);
export const DELIVERY_POLICY_IMAGE = withBasePath(RAW_DELIVERY_POLICY_IMAGE);
export const REFUND_POLICY_IMAGE = withBasePath(RAW_REFUND_POLICY_IMAGE);
export const GALLERY_SLOT_IMAGES = RAW_GALLERY_SLOT_IMAGES.map(withBasePath);
export const PRODUCT_SLOT_IMAGES: Record<string, string> = Object.fromEntries(
  Object.entries(RAW_PRODUCT_SLOT_IMAGES).map(([k, v]) => [k, withBasePath(v)])
);
export const PRODUCT_GALLERY_IMAGES: Record<string, string[]> =
  Object.fromEntries(
    Object.entries(RAW_PRODUCT_GALLERY_IMAGES).map(([k, imgs]) => [
      k,
      imgs.map(withBasePath),
    ])
  );
export const SIZE_GUIDE_SLOT_IMAGES: Record<string, string> =
  Object.fromEntries(
    Object.entries(RAW_SIZE_GUIDE_SLOT_IMAGES).map(([k, v]) => [
      k,
      withBasePath(v),
    ])
  );

export const WHITE_OLIVE_PLACEHOLDER_PATH = withBasePath(
  "/images/placeholders/ringer-tee-white-olive-placeholder-clean.jpg"
);

export const CURATED_GALLERY_BATCH_IMAGES: string[] = [
  withBasePath("/images/gallery/batch-01.jpg"),
  withBasePath("/images/gallery/batch-02.jpg"),
  withBasePath("/images/gallery/batch-04.jpg"),
];

export const CURATED_PRODUCT_GALLERIES: Record<string, string[]> = {
  "blue-striped-shirt": [
    withBasePath("/images/products/blue-striped-shirt.jpg"),
    withBasePath("/images/products/blue-striped-shirt-2.jpg"),
  ],
  "brown-white-ringer-t-shirt": [
    withBasePath("/images/products/brown-white-ringer-t-shirt.jpg"),
    withBasePath("/images/products/brown-white-ringer-t-shirt-2.jpg"),
  ],
  "fw25-hoodie-set-black": [
    withBasePath("/images/products/fw25-hoodie-set-black.jpg"),
    withBasePath("/images/products/fw25-hoodie-set-black-2.jpg"),
  ],
  "fw25-hoodie-set-brown": [
    withBasePath("/images/products/fw25-hoodie-set-brown.jpg"),
  ],
  "white-olive-ringer-t-shirt": [
    withBasePath("/images/products/white-olive-ringer-t-shirt.jpg"),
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
    if (dbPath === svgSlotPath && slotPath !== withBasePath(svgSlotPath)) {
      return slotPath;
    }
    if (REMOVED_PRODUCT_IMAGE_PATHS.has(dbPath)) {
      return slotPath;
    }
    if (dbPath === "/images/products/white-olive-ringer-t-shirt-2.jpg") {
      return WHITE_OLIVE_PLACEHOLDER_PATH;
    }
    return withBasePath(dbPath);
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
          : withBasePath(p)
      );

    return mapped.length > 0 ? mapped : slotGallery;
  }

  return slotGallery;
}
