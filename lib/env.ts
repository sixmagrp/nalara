/**
 * Shared environment constants.
 * Single source of truth — import from here instead of re-declaring inline.
 */

export const IS_DEV =
  typeof window !== "undefined"
    ? window.location.hostname === "localhost"
    : process.env.NODE_ENV === "development";

export const IS_PROD = !IS_DEV;
