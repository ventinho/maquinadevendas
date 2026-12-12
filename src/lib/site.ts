// Brand name, decided in one place.
export const BRAND = "Plainspecx";

/** Public origin, no trailing slash. Prerendered pages bake the build-time value, so the fallback is the live domain. */
export const SITE_URL = (process.env.PUBLIC_BASE_URL?.trim() || "https://plainspecx.com").replace(/\/+$/, "");
