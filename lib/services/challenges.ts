import { createClient } from "@/lib/supabase/client";
import { selectDuelQuestions } from "@/lib/services/duel";
import type { FollowListItem } from "@/lib/services/social";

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

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  const { error } = await supabase
    .from("duel_challenges")
    .insert({ challenger_id: user.id, challenged_id: challengedId, expires_at: expiresAt });

  // No conflict — done.
  if (!error) return;

  // Unique constraint violation: a row already exists for this pair.
  // Re-challenge is allowed if the previous challenge is in a terminal state:
  //   - status "declined"
  //   - expired by time
  //   - status "accepted" and the linked duel session is "finished"
  if (error.code === "23505") {
    const { data: existing } = await supabase
      .from("duel_challenges")
      .select("id, status, duel_id, expires_at")
      .eq("challenger_id", user.id)
      .eq("challenged_id", challengedId)
      .single();

    if (!existing) throw new Error("ALREADY_PENDING");

    const isExpiredByTime = new Date(existing.expires_at) < new Date();
    const isDeclined = existing.status === "declined";

    let isDuelFinished = false;
    if (existing.status === "accepted" && existing.duel_id) {
      const { data: session } = await supabase
        .from("duel_sessions")
        .select("status")
        .eq("id", existing.duel_id)
        .single();
      isDuelFinished = session?.status === "finished";
    }

    const canRechallenge = isDeclined || isExpiredByTime || isDuelFinished;
    if (!canRechallenge) throw new Error("ALREADY_PENDING");

    // Re-use the existing row — reset to pending with fresh expiry
    const { error: updateError } = await supabase
      .from("duel_challenges")
      .update({
        status: "pending",
        duel_id: null,
        expires_at: expiresAt,
        created_at: new Date().toISOString(),
      })
      .eq("id", existing.id);

    if (updateError) throw updateError;
    return;
  }

  throw error;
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
    .select("challenged_id, status, duel_id")
    .eq("challenger_id", userId)
    .in("status", ["pending", "accepted"])
    .gt("expires_at", new Date().toISOString());

  if (!data || data.length === 0) return new Set();

  // For accepted challenges, check if the linked duel is already finished.
  // If finished, the challenger is free to send a new challenge.
  const acceptedDuelIds = data
    .filter((c) => c.status === "accepted" && c.duel_id)
    .map((c) => c.duel_id as string);

  let finishedDuelIds = new Set<string>();
  if (acceptedDuelIds.length > 0) {
    const { data: sessions } = await supabase
      .from("duel_sessions")
      .select("id")
      .in("id", acceptedDuelIds)
      .eq("status", "finished");
    finishedDuelIds = new Set((sessions ?? []).map((s) => s.id));
  }

  return new Set(
    data
      .filter(
        (c) =>
          !(c.status === "accepted" && c.duel_id && finishedDuelIds.has(c.duel_id))
      )
      .map((c) => c.challenged_id)
  );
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
