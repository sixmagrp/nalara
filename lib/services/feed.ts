import { createClient } from "@/lib/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface FeedItem {
  id: string;
  actor_id: string;
  target_id: string | null;
  activity_type: string;
  metadata: Record<string, any>;
  created_at: string;
  actor?: {
    display_name: string | null;
    photo_url: string | null;
    current_level: number;
  };
}

/** Ambil feed dari diri sendiri + orang yang di-follow. Limit 20 item terbaru. */
export async function getFeed(userId: string): Promise<FeedItem[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("activity_feed")
    .select(`
      id, actor_id, target_id, activity_type, metadata, created_at,
      actor:profiles!actor_id(display_name, photo_url, current_level)
    `)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) throw error;
  return (data ?? []) as unknown as FeedItem[];
}

/** Catat satu aktivitas baru. Fire-and-forget — tidak melempar jika gagal. */
/**
 * Log an activity feed entry.
 *
 * @param actorId  - User who performed the action
 * @param type     - Activity type string
 * @param metadata - Arbitrary payload
 * @param targetId - Optional target user/entity
 * @param client   - Optional Supabase client override (e.g. admin client from API routes).
 *                   Defaults to the browser client so callers in client components need not pass one.
 */
export async function logActivity(
  actorId: string,
  type: FeedItem["activity_type"],
  metadata: Record<string, any> = {},
  targetId?: string,
  client?: SupabaseClient
): Promise<void> {
  const supabase = client ?? createClient();

  const { error } = await supabase.from("activity_feed").insert({
    actor_id: actorId,
    activity_type: type,
    metadata,
    ...(targetId ? { target_id: targetId } : {}),
  });

  if (error) {
    console.error("[FEED] logActivity failed:", error.message);
  }
}

/** Berapa item baru sejak timestamp `since` (ISO string). */
export async function getUnreadCount(userId: string, since: string): Promise<number> {
  const supabase = createClient();

  const { count, error } = await supabase
    .from("activity_feed")
    .select("id", { count: "exact", head: true })
    .gt("created_at", since);

  if (error) return 0;
  return count ?? 0;
}

/** Helper: relative timestamp ("2 jam lalu", "baru saja", dll.) */
export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return "baru saja";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} mnt lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} hari lalu`;
  return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

/** Teks deskripsi untuk setiap activity_type. */
export function feedItemText(item: FeedItem): string {
  const name = item.actor?.display_name || "Scholar";
  const m = item.metadata ?? {};
  switch (item.activity_type) {
    case "duel_win":       return `🏆 ${name} menang duel melawan ${m.opponent ?? "lawan"}`;
    case "duel_loss":      return `⚔️ ${name} kalah duel melawan ${m.opponent ?? "lawan"}`;
    case "duel_draw":      return `🤝 ${name} seri duel melawan ${m.opponent ?? "lawan"}`;
    case "level_up":       return `🚀 ${name} naik ke Level ${m.level ?? "baru"}!`;
    case "badge_earned":   return `🎖️ ${name} mendapat badge ${m.badge ?? "baru"}`;
    case "streak_milestone": return `🔥 ${name} streak ${m.days ?? "?"} hari!`;
    case "module_completed": return `📚 ${name} menyelesaikan modul ${m.module ?? ""}`;
    case "followed_you":   return `👥 ${name} mulai mengikutimu`;
    default:               return `${name} melakukan sesuatu`;
  }
}
