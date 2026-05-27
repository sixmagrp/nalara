import { createClient } from "@/lib/supabase/client";
import { findOrCreateDuel } from "@/lib/duel";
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
  // Joined challenger profile
  challenger?: {
    display_name: string | null;
    photo_url: string | null;
    current_level: number;
  };
}

// ─── Send / respond ──────────────────────────────────────────────────────────

export async function sendChallenge(challengedId: string): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");

  const { error } = await supabase
    .from("duel_challenges")
    .insert({ challenger_id: user.id, challenged_id: challengedId });

  if (error) {
    // Duplicate pending challenge → not a hard error for the UI
    if (error.code === "23505") throw new Error("ALREADY_PENDING");
    throw error;
  }
}

export async function acceptChallenge(
  challengeId: string,
  challengerId: string,
  metadata: any
): Promise<string> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");

  // Create a duel session using the existing RPC
  const session = await findOrCreateDuel(user.id, metadata, "Penalaran Umum");

  // Update challenge status
  await supabase
    .from("duel_challenges")
    .update({ status: "accepted", duel_id: session.id })
    .eq("id", challengeId)
    .eq("challenged_id", user.id);

  return session.id;
}

export async function declineChallenge(challengeId: string): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");

  const { error } = await supabase
    .from("duel_challenges")
    .update({ status: "declined" })
    .eq("id", challengeId)
    .eq("challenged_id", user.id);

  if (error) throw error;
}

// ─── Fetch lists ──────────────────────────────────────────────────────────────

/** Incoming pending challenges for the current user. */
export async function getIncomingChallenges(userId: string): Promise<DuelChallenge[]> {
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

  // Fetch challenger profiles
  const challengerIds = [...new Set(data.map((c) => c.challenger_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, display_name, photo_url, current_level")
    .in("id", challengerIds);

  const profileMap = Object.fromEntries((profiles ?? []).map((p) => [p.id, p]));

  return data.map((c) => ({
    ...c,
    challenger: profileMap[c.challenger_id],
  }));
}

/** Sent challenges still pending (to prevent duplicate UI). */
export async function getSentPendingIds(userId: string): Promise<Set<string>> {
  const supabase = createClient();

  const { data } = await supabase
    .from("duel_challenges")
    .select("challenged_id")
    .eq("challenger_id", userId)
    .eq("status", "pending")
    .gt("expires_at", new Date().toISOString());

  return new Set((data ?? []).map((r) => r.challenged_id));
}

/** Following list enriched with pending-challenge status — used to render the Tantang tab. */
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
