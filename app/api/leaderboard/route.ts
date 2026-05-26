import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const MOCK_LEADERS = [
  {
    id: "mock-user-1",
    name: "Ahmad Jalal",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmad",
    points: 4500,
    currentLevel: 4,
    streak: 8,
    domainProficiency: { "Penalaran Umum": 80, "Pengetahuan Kuantitatif": 65 },
    cardConfig: { themeId: "default", badgeIds: ["alpha_tester"] },
    isPublicCard: true,
  },
  {
    id: "mock-user-2",
    name: "Siti Rahma",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Siti",
    points: 3800,
    currentLevel: 3,
    streak: 12,
    domainProficiency: { "Penalaran Umum": 75, "Pengetahuan Kuantitatif": 70 },
    cardConfig: { themeId: "default", badgeIds: [] },
    isPublicCard: true,
  },
  {
    id: "mock-user-id-12345", // Match current mock scholar's uid
    name: "Mock Scholar",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=MockScholar",
    points: 3500,
    currentLevel: 3,
    streak: 5,
    domainProficiency: { "Penalaran Umum": 60, "Pengetahuan Kuantitatif": 40 },
    cardConfig: { themeId: "default", badgeIds: ["alpha_tester"] },
    isPublicCard: true,
  },
  {
    id: "mock-user-4",
    name: "Budi Santoso",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Budi",
    points: 2900,
    currentLevel: 2,
    streak: 3,
    domainProficiency: { "Penalaran Umum": 50, "Pengetahuan Kuantitatif": 35 },
    cardConfig: { themeId: "default", badgeIds: [] },
    isPublicCard: true,
  },
];

export async function GET() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("profiles")
      .select(
        "id, display_name, email, photo_url, total_points, current_level, streak_count, domain_proficiency, card_config, is_public_card"
      )
      .order("total_points", { ascending: false })
      .limit(100);

    if (error) {
      console.warn("[LEADERBOARD API] Supabase query failed. Falling back to mock leaders:", error.message);
      return NextResponse.json({ leaders: MOCK_LEADERS });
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
    console.warn("[LEADERBOARD API] Exception occurred. Falling back to mock leaders:", e);
    return NextResponse.json({ leaders: MOCK_LEADERS });
  }
}
