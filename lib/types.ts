/**
 * Core type definitions.
 * Transformation functions have been moved to @/lib/transformers.
 */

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
 */
export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

/**
 * Camel-cased view used by legacy components (mimics old Clerk unsafeMetadata shape).
 * Generated from UserProfile via `profileToLegacyMetadata()` in @/lib/transformers.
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

// Re-export transformers for backward compatibility — prefer importing from @/lib/transformers directly.
export { profileToLegacyMetadata, legacyMetadataToDbPatch } from "./transformers";
