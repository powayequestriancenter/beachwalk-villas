// Widths of the pre-built image variants (see scripts/build-image-variants.mjs).
// Must equal next.config's deviceSizes + imageSizes.
export const DEVICE_SIZES = [640, 828, 1080, 1200, 1600, 2000];
export const IMAGE_SIZES = [128, 256, 400];
export const VARIANT_WIDTHS = [...IMAGE_SIZES, ...DEVICE_SIZES];
