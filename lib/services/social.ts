import { createClient } from "@/lib/supabase/client";
import { logActivity } from "@/lib/services/feed";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface FollowCounts {
  followers: number;
  following: number;
}

// ─── Follow / Unfollow ────────────────────────────────────────────────────────

export async function followUser(targetId: string): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");

  const { error } = await supabase
    .from("user_follows")
    .insert({ follower_id: user.id, following_id: targetId });

  if (error) throw error;

  // Notify the followed user in their feed (fire-and-forget)
  logActivity(user.id, "followed_you", {}, targetId);
}

export async function unfollowUser(targetId: string): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");

  const { error } = await supabase
    .from("user_follows")
    .delete()
    .eq("follower_id", user.id)
    .eq("following_id", targetId);

  if (error) throw error;
}

// ─── Status & Counts ─────────────────────────────────────────────────────────

/** Returns true if the currently signed-in user follows `targetId`. */
export async function getFollowStatus(targetId: string): Promise<boolean> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data, error } = await supabase
    .from("user_follows")
    .select("follower_id")
    .eq("follower_id", user.id)
    .eq("following_id", targetId)
    .maybeSingle();

  if (error) throw error;
  return data !== null;
}

/** Returns follower and following counts for a given profile. */
export async function getFollowCounts(profileId: string): Promise<FollowCounts> {
  const supabase = createClient();

  const [followersRes, followingRes] = await Promise.all([
    supabase
      .from("user_follows")
      .select("follower_id", { count: "exact", head: true })
      .eq("following_id", profileId),
    supabase
      .from("user_follows")
      .select("following_id", { count: "exact", head: true })
      .eq("follower_id", profileId),
  ]);

  return {
    followers: followersRes.count ?? 0,
    following: followingRes.count ?? 0,
  };
}

/** Check if A follows B (used to gate the Duel button). */
export async function checkFollowRelation(
  followerId: string,
  followingId: string
): Promise<boolean> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("user_follows")
    .select("follower_id")
    .eq("follower_id", followerId)
    .eq("following_id", followingId)
    .maybeSingle();

  if (error) throw error;
  return data !== null;
}

// ─── Lists ────────────────────────────────────────────────────────────────────

export interface FollowListItem {
  id: string;
  display_name: string | null;
  photo_url: string | null;
  current_level: number;
  total_points: number;
  is_public_card: boolean;
}

/** Profiles of users who follow `profileId`. */
export async function getFollowersList(profileId: string): Promise<FollowListItem[]> {
  const supabase = createClient();

  const { data: follows, error: fErr } = await supabase
    .from("user_follows")
    .select("follower_id")
    .eq("following_id", profileId);

  if (fErr) throw fErr;
  if (!follows || follows.length === 0) return [];

  const ids = follows.map((r) => r.follower_id);
  const { data: profiles, error: pErr } = await supabase
    .from("profiles")
    .select("id, display_name, photo_url, current_level, total_points, is_public_card")
    .in("id", ids);

  if (pErr) throw pErr;
  return (profiles ?? []) as FollowListItem[];
}

// ─── Search ───────────────────────────────────────────────────────────────────

/** Search profiles by display_name (ILIKE) or Nalara ID prefix ("nal-xxxxxx"). */
export async function searchUsers(query: string): Promise<FollowListItem[]> {
  const supabase = createClient();
  const isNalId = query.toLowerCase().startsWith("nal-");
  let qb = supabase
    .from("profiles")
    .select("id, display_name, photo_url, current_level, total_points, is_public_card")
    .limit(10);

  if (isNalId) {
    const shortId = query.slice(4).toLowerCase();
    qb = qb.ilike("id", `${shortId}%`);
  } else {
    qb = qb.ilike("display_name", `%${query}%`);
  }

  const { data, error } = await qb;
  if (error) throw error;
  return (data ?? []) as FollowListItem[];
}

/** Derive the Nalara display ID from a UUID — matches the Scholar ID on the card. */
export function toNalaraId(uuid: string): string {
  return "NAL-" + uuid.substring(0, 8).toUpperCase();
}

/** Profiles of users that `profileId` follows. */
export async function getFollowingList(profileId: string): Promise<FollowListItem[]> {
  const supabase = createClient();

  const { data: follows, error: fErr } = await supabase
    .from("user_follows")
    .select("following_id")
    .eq("follower_id", profileId);

  if (fErr) throw fErr;
  if (!follows || follows.length === 0) return [];

  const ids = follows.map((r) => r.following_id);
  const { data: profiles, error: pErr } = await supabase
    .from("profiles")
    .select("id, display_name, photo_url, current_level, total_points, is_public_card")
    .in("id", ids);

  if (pErr) throw pErr;
  return (profiles ?? []) as FollowListItem[];
}
