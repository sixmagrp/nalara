const DELTA = {
  correct: { Easy: 1, Medium: 3, Hard: 6 },
  wrong:   { Easy: -3, Medium: -2, Hard: -1 },
} as const;

export const DIFFICULTY_RANKS = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
} as const;

export type Difficulty = "Easy" | "Medium" | "Hard";

export function updateDomainProficiency(
  current: number,
  isCorrect: boolean,
  difficulty: Difficulty
): number {
  const delta = isCorrect
    ? DELTA.correct[difficulty]
    : DELTA.wrong[difficulty];
  return Math.min(100, Math.max(0, current + delta));
}

export function difficultyFromProficiency(
  proficiency: number
): Difficulty {
  if (proficiency >= 70) return "Hard";
  if (proficiency >= 35) return "Medium";
  return "Easy";
}
