// Re-export shim — canonical location is @/lib/services/social
// Import from the new path in new code.
export type { FollowCounts, FollowListItem } from "./services/social";
export {
  followUser,
  unfollowUser,
  getFollowStatus,
  getFollowCounts,
  checkFollowRelation,
  getFollowersList,
  searchUsers,
  toNalaraId,
  getFollowingList,
} from "./services/social";
