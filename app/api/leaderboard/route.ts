import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("profiles")
      .select(
        "id, display_name, email, photo_url, total_points, current_level, streak_count, domain_proficiency, card_config, is_public_card"
      )
      .eq("is_public_card", true)
      .order("total_points", { ascending: false })
      .limit(100);

    if (error) {
      console.error(error);
      return NextResponse.json({ error: "Failed to fetch leaders" }, { status: 500 });
    }

    const leaders = (data || []).map((u) => ({
      id: u.id,
      name: u.display_name || u.email?.split("@")[0] || "Scholar",
      avatarUrl: u.photo_url,
      points: u.total_points || 0,
      currentLevel: u.current_level || 1,
      streak: u.streak_count || 0,
      domainProficiency: u.domain_proficiency || {},
      cardConfig: u.card_config || { themeId: "default", badgeIds: [] },
      isPublicCard: u.is_public_card !== false,
    }));

    return NextResponse.json({ leaders });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to fetch leaders" }, { status: 500 });
  }
}
