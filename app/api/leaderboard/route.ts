import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Score helpers — daily/monthly use question count (actual points depend on
// difficulty and are not stored per-day in dailyStats)
function getDailyScore(prefs: any, todayKey: string): number {
  return prefs?.dailyStats?.[todayKey]?.total || 0;
}

function getMonthlyScore(prefs: any, monthPrefix: string): number {
  const stats = prefs?.dailyStats || {};
  return Object.entries(stats)
    .filter(([key]) => key.startsWith(monthPrefix))
    .reduce((sum, [, s]: [string, any]) => sum + (s?.total || 0), 0);
}

function wibToday(): string {
  const wib = new Date(Date.now() + 7 * 3600 * 1000);
  return wib.toISOString().split("T")[0];
}

function wibMonthPrefix(): string {
  return wibToday().slice(0, 7); // "YYYY-MM"
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tab = searchParams.get("tab") || "alltime";
  const userId = searchParams.get("userId") || "";

  const supabase = createAdminClient();

  try {
    // ── Friends tab: get mutual follow IDs first ─────────────────────────
    let friendIds: string[] | null = null;
    if (tab === "friends" && userId) {
      const [followingRes, followersRes] = await Promise.all([
        supabase.from("user_follows").select("following_id").eq("follower_id", userId),
        supabase.from("user_follows").select("follower_id").eq("following_id", userId),
      ]);
      const followingSet = new Set((followingRes.data || []).map((r: any) => r.following_id));
      const followerSet  = new Set((followersRes.data || []).map((r: any) => r.follower_id));
      friendIds = [...followingSet].filter(id => followerSet.has(id));
      // include the user themselves so they appear in the list
      if (userId) friendIds.push(userId);
    }

    // ── Fetch profiles ────────────────────────────────────────────────────
    const needsPrefs = tab === "daily" || tab === "monthly";
    const selectCols = [
      "id", "display_name", "email", "photo_url",
      "total_points", "current_level", "streak_count",
      "domain_proficiency", "card_config", "is_public_card",
      ...(needsPrefs ? ["preferences"] : []),
    ].join(", ");

    let query = supabase.from("profiles").select(selectCols).limit(200);
    if (tab === "friends" && friendIds) {
      if (friendIds.length === 0) {
        return NextResponse.json({ leaders: [], tab });
      }
      query = query.in("id", friendIds);
    }

    const { data, error } = await query;
    if (error) throw error;

    // ── Compute score per tab ─────────────────────────────────────────────
    const today = wibToday();
    const monthPrefix = wibMonthPrefix();

    const leaders = (data || [])
      .map((u: any) => {
        let score = 0;
        if (tab === "daily")   score = getDailyScore(u.preferences, today);
        else if (tab === "monthly") score = getMonthlyScore(u.preferences, monthPrefix);
        else score = u.total_points || 0; // alltime & friends

        return {
          id: u.id,
          name: u.display_name || u.email?.split("@")[0] || "Scholar",
          avatarUrl: u.photo_url,
          score,
          points: u.total_points || 0,
          currentLevel: u.current_level || 1,
          streak: u.streak_count || 0,
          domainProficiency: u.domain_proficiency || {},
          cardConfig: u.card_config || { themeId: "default", badgeIds: [] },
          isPublicCard: u.is_public_card !== false,
        };
      })
      .filter((u: any) => tab === "friends" || u.score > 0 || tab === "alltime")
      .sort((a: any, b: any) => b.score - a.score)
      .slice(0, 50);

    return NextResponse.json({ leaders, tab });
  } catch (e: any) {
    console.warn("[LEADERBOARD API] Error:", e?.message);
    return NextResponse.json({ leaders: [], tab, error: e?.message });
  }
}
