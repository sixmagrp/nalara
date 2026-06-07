// Re-export shim — canonical location is @/lib/services/duel
// Import from the new path in new code.
export type { DuelQuestion } from "./services/duel";
export {
  selectDuelQuestions,
  findOrCreateDuel,
  subscribeToDuel,
  submitAnswers,
  cancelMatchmaking,
  scoreDuel,
} from "./services/duel";
