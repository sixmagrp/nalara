// Re-export shim — canonical location is @/lib/data/badges
// Import from the new path in new code.
export type { BadgeTier, BadgeCategory, BadgeConfig } from "./data/badges";
export { BADGE_REGISTRY, evaluateUnlockedBadges } from "./data/badges";
