// Re-export shim — canonical location is @/lib/services/challenges
// Import from the new path in new code.
export type { DuelChallenge } from "./services/challenges";
export {
  sendChallenge,
  acceptChallenge,
  declineChallenge,
  getIncomingChallenges,
  getSentChallenges,
  getSentPendingIds,
  getFollowingForChallenge,
} from "./services/challenges";
