import { createClient } from "@/lib/supabase/client";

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
