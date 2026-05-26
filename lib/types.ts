/**
 * User profile data — replaces Clerk unsafeMetadata.
 * Mirrors public.profiles columns in Supabase.
 */
export interface UserProfile {
  id: string;
  email: string | null;
  display_name: string | null;
  photo_url: string | null;
  role: "admin" | "scholar" | "user";

  gems: number;
  streak_count: number;
  daily_questions_done: number;
  total_questions_done: number;
  total_points: number;
  accuracy: number;
  current_level: number;
  mastery: number;
  learning_path_progress: number;

  domain_proficiency: Record<string, number>;
  inventory: {
    streakFreezes: number;
    unlockedThemes: string[];
    unlockedTryouts?: string[];
    [key: string]: any;
  };
  earned_secret_badges: string[];
  card_config: {
    themeId: string;
    badgeIds: string[];
  };
  is_public_card: boolean;
  completed_lessons: Record<string, number[]>;
  /** Catch-all bag for misc user preferences (thinkMode, interests, scholarLevel, etc.) */
  preferences: Record<string, any>;

  created_at: string;
  updated_at: string;
}

/**
 * Auth user (Supabase auth.users) — minimal shape we expose to UI.
 * Replaces FirebaseLikeUser + Clerk User.
 */
export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

/**
 * Camel-cased view used by legacy components (mimics unsafeMetadata shape).
 * Generated from UserProfile via `profileToLegacyMetadata()`.
 */
export interface LegacyMetadata {
  gems: number;
  streakCount: number;
  dailyQuestionsDone: number;
  totalQuestionsDone: number;
  totalPoints: number;
  accuracy: number;
  currentLevel: number;
  mastery: number;
  learningPathProgress: number;
  role: string;
  domainProficiency: Record<string, number>;
  inventory: {
    streakFreezes: number;
    unlockedThemes: string[];
    unlockedTryouts?: string[];
    [key: string]: any;
  };
  earnedSecretBadges: string[];
  cardConfig: { themeId: string; badgeIds: string[] };
  isPublicCard: boolean;
  completedLessons: Record<string, number[]>;
  /** Misc preferences mirror of `preferences` JSON column. */
  preferences: Record<string, any>;
  displayName?: string | null;
  photoURL?: string | null;
}

export function profileToLegacyMetadata(p: UserProfile | null): LegacyMetadata | null {
  if (!p) return null;
  return {
    gems: p.gems,
    streakCount: p.streak_count,
    dailyQuestionsDone: p.daily_questions_done,
    totalQuestionsDone: p.total_questions_done,
    totalPoints: p.total_points,
    accuracy: p.accuracy,
    currentLevel: p.current_level,
    mastery: p.mastery,
    learningPathProgress: p.learning_path_progress,
    role: p.role,
    domainProficiency: p.domain_proficiency || {},
    inventory: p.inventory || { streakFreezes: 0, unlockedThemes: ["default"] },
    earnedSecretBadges: p.earned_secret_badges || [],
    cardConfig: p.card_config || { themeId: "default", badgeIds: [] },
    isPublicCard: p.is_public_card,
    completedLessons: p.completed_lessons || {},
    preferences: p.preferences || {},
    displayName: p.display_name,
    photoURL: p.photo_url,
  };
}

/**
 * Reverse mapping: legacy camelCase metadata partial → snake_case DB columns.
 * Used so existing code that does `update({ unsafeMetadata: { gems: 5 } })`
 * can be translated to a Supabase profiles update.
 */
export function legacyMetadataToDbPatch(
  patch: Partial<LegacyMetadata>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (patch.gems !== undefined) out.gems = patch.gems;
  if (patch.streakCount !== undefined) out.streak_count = patch.streakCount;
  if (patch.dailyQuestionsDone !== undefined) out.daily_questions_done = patch.dailyQuestionsDone;
  if (patch.totalQuestionsDone !== undefined) out.total_questions_done = patch.totalQuestionsDone;
  if (patch.totalPoints !== undefined) out.total_points = patch.totalPoints;
  if (patch.accuracy !== undefined) out.accuracy = patch.accuracy;
  if (patch.currentLevel !== undefined) out.current_level = patch.currentLevel;
  if (patch.mastery !== undefined) out.mastery = patch.mastery;
  if (patch.learningPathProgress !== undefined) out.learning_path_progress = patch.learningPathProgress;
  if (patch.role !== undefined) out.role = patch.role;
  if (patch.domainProficiency !== undefined) out.domain_proficiency = patch.domainProficiency;
  if (patch.inventory !== undefined) out.inventory = patch.inventory;
  if (patch.earnedSecretBadges !== undefined) out.earned_secret_badges = patch.earnedSecretBadges;
  if (patch.cardConfig !== undefined) out.card_config = patch.cardConfig;
  if (patch.isPublicCard !== undefined) out.is_public_card = patch.isPublicCard;
  if (patch.completedLessons !== undefined) out.completed_lessons = patch.completedLessons;
  if (patch.preferences !== undefined) out.preferences = patch.preferences;
  if (patch.displayName !== undefined) out.display_name = patch.displayName;
  if (patch.photoURL !== undefined) out.photo_url = patch.photoURL;
  return out;
}
