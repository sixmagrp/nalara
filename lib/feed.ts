// Re-export shim — canonical location is @/lib/services/feed
// Import from the new path in new code.
export type { FeedItem } from "./services/feed";
export {
  getFeed,
  logActivity,
  getUnreadCount,
  timeAgo,
  feedItemText,
} from "./services/feed";
