import { createClient } from "@/lib/supabase/client";
import { selectDuelQuestions } from "@/lib/duel";
import type { FollowListItem } from "@/lib/social";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DuelChallenge {
  id: string;
  challenger_id: string;
  challenged_id: string;
  status: "pending" | "accepted" | "declined" | "expired";
  duel_id: string | null;
  expires_at: string;
  created_at: string;
  // Joined profiles (present when fetched via the helper functions below)
  challenger?: {
    display_name: string | null;
    photo_url: string | null;
    current_level: number;
  };
  challenged?: {
    display_name: string | null;
    photo_url: string | null;
    current_level: number;
  };
  /** Status of the linked duel session — "battle" | "finished" | etc. */
  duel_status?: string;
}

// ─── Internal: create a dedicated challenge duel session ─────────────────────
// Bypasses arena matchmaking entirely.
// Both player IDs are set upfront; status starts as "battle" (async play).
// The session expires after 24 hours via the create_challenge_duel RPC.

const CHALLENGE_SUBTEST = "Penalaran Umum";

async function createChallengeDuelSession(
  challengerId: string,
  challengedId: string,
  challengedMetadata: any
): Promise<string> {
  const supabase = createClient();

  // 1. Fetch challenger profile from DB
  const { data: cProfile } = await supabase
    .from("profiles")
    .select("id, display_name, photo_url, current_level, total_points")
    .eq("id", challengerId)
    .single();

  // 2. Select 10 questions (same pool as arena)
  const { questions, answerKey } = await selectDuelQuestions(CHALLENGE_SUBTEST);
  if (questions.length === 0) {
    throw new Error(`No questions available for challenge (${CHALLENGE_SUBTEST})`);
  }

  // 3. Build simplified profiles for DB storage
  const p1Profile = {
    uid: challengerId,
    displayName: cProfile?.display_name || "Scholar",
    photoURL: cProfile?.photo_url ?? null,
    level: cProfile?.current_level ?? 1,
    points: cProfile?.total_points ?? 0,
  };

  const p2Profile = {
    uid: challengedId,
    displayName:
      challengedMetadata?.display_name ||
      challengedMetadata?.displayName ||
      "Scholar",
    photoURL:
      challengedMetadata?.photo_url ??
      challengedMetadata?.photoURL ??
      null,
    level:
      challengedMetadata?.current_level ??
      challengedMetadata?.currentLevel ??
      1,
    points:
      challengedMetadata?.total_points ??
      challengedMetadata?.totalPoints ??
      0,
  };

  // 4. Call the SECURITY DEFINER RPC
  //    Creates duel_sessions row with duel_type='challenge', status='battle',
  //    both players set, expires_at = now + 24h.
  const { data, error } = await supabase.rpc("create_challenge_duel", {
    p_challenger_id: challengerId,
    p_challenged_id: challengedId,
    p_challenger_profile: p1Profile,
    p_challenged_profile: p2Profile,
    p_subtest: CHALLENGE_SUBTEST,
    p_questions: questions,
    p_answer_key: answerKey,
  });

  if (error) throw error;

  const session = Array.isArray(data) ? data[0] : data;
  if (!session?.id) throw new Error("create_challenge_duel returned no session");

  return session.id;
}

// ─── Public: send / respond ───────────────────────────────────────────────────

/** Challenger sends a challenge invite. */
export async function sendChallenge(challengedId: string): Promise<void> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");

  const { error } = await supabase
    .from("duel_challenges")
    .insert({ challenger_id: user.id, challenged_id: challengedId });

  if (error) {
    if (error.code === "23505") throw new Error("ALREADY_PENDING");
    throw error;
  }
}

/**
 * Challenged user accepts a challenge.
 * Creates a dedicated async duel session — NOT arena matchmaking.
 * Returns the new duel session ID.
 */
export async function acceptChallenge(
  challengeId: string,
  challengerId: string,
  metadata: any
): Promise<string> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");

  // Create a dedicated challenge session (both players pre-set, 24h async)
  const duelId = await createChallengeDuelSession(challengerId, user.id, metadata);

  // Mark the challenge as accepted and link the duel
  const { error } = await supabase
    .from("duel_challenges")
    .update({ status: "accepted", duel_id: duelId })
    .eq("id", challengeId)
    .eq("challenged_id", user.id);

  if (error) throw error;

  return duelId;
}

/** Challenged user declines a challenge. */
export async function declineChallenge(challengeId: string): Promise<void> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");

  const { error } = await supabase
    .from("duel_challenges")
    .update({ status: "declined" })
    .eq("id", challengeId)
    .eq("challenged_id", user.id);

  if (error) throw error;
}

// ─── Public: fetch lists ───────────────────────────────────────────────────────

/** Incoming pending challenges for the current user. */
export async function getIncomingChallenges(
  userId: string
): Promise<DuelChallenge[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("duel_challenges")
    .select("*")
    .eq("challenged_id", userId)
    .eq("status", "pending")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false });

  if (error) throw error;
  if (!data || data.length === 0) return [];

  const challengerIds = [...new Set(data.map((c) => c.challenger_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, display_name, photo_url, current_level")
    .in("id", challengerIds);

  const profileMap = Object.fromEntries((profiles ?? []).map((p) => [p.id, p]));

  return data.map((c) => ({ ...c, challenger: profileMap[c.challenger_id] }));
}

/**
 * Sent challenges (pending + accepted).
 * Accepted ones carry a duel_id — the challenger uses this to navigate to the battle room.
 * Also enriches accepted challenges with the live duel session status (duel_status field)
 * so the UI can distinguish "game still active" vs "game already finished".
 */
export async function getSentChallenges(
  userId: string
): Promise<DuelChallenge[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("duel_challenges")
    .select("*")
    .eq("challenger_id", userId)
    .in("status", ["pending", "accepted"])
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) throw error;
  if (!data || data.length === 0) return [];

  // Batch-fetch challenged user profiles
  const challengedIds = [...new Set(data.map((c) => c.challenged_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, display_name, photo_url, current_level")
    .in("id", challengedIds);

  const profileMap = Object.fromEntries((profiles ?? []).map((p) => [p.id, p]));

  // Batch-fetch duel session statuses for accepted challenges
  // This lets us show "Selesai" vs "Aktif" without needing a DB migration.
  const acceptedDuelIds = data
    .filter((c) => c.status === "accepted" && c.duel_id)
    .map((c) => c.duel_id as string);

  let duelStatusMap: Record<string, string> = {};
  if (acceptedDuelIds.length > 0) {
    const { data: sessions } = await supabase
      .from("duel_sessions")
      .select("id, status")
      .in("id", acceptedDuelIds);
    duelStatusMap = Object.fromEntries(
      (sessions ?? []).map((s) => [s.id, s.status])
    );
  }

  return data.map((c) => ({
    ...c,
    challenged: profileMap[c.challenged_id],
    duel_status: c.duel_id ? duelStatusMap[c.duel_id] : undefined,
  }));
}

/**
 * IDs of users for whom the current user already has an in-flight challenge
 * (pending = waiting for response, accepted = duel session created).
 * Used to grey-out the "Tantang" button in the following list.
 */
export async function getSentPendingIds(userId: string): Promise<Set<string>> {
  const supabase = createClient();

  const { data } = await supabase
    .from("duel_challenges")
    .select("challenged_id")
    .eq("challenger_id", userId)
    .in("status", ["pending", "accepted"])
    .gt("expires_at", new Date().toISOString());

  return new Set((data ?? []).map((r) => r.challenged_id));
}

/** Following list enriched with pending-challenge status. */
export async function getFollowingForChallenge(
  userId: string
): Promise<(FollowListItem & { hasPendingChallenge: boolean })[]> {
  const { getFollowingList } = await import("@/lib/social");
  const [following, sentIds] = await Promise.all([
    getFollowingList(userId),
    getSentPendingIds(userId),
  ]);

  return following.map((u) => ({
    ...u,
    hasPendingChallenge: sentIds.has(u.id),
  }));
}
