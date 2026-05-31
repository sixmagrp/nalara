"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RefreshCw, Users, ChevronDown, ChevronUp } from "lucide-react";
import { getFeed, timeAgo, feedItemText, type FeedItem } from "@/lib/feed";

const MAX_VISIBLE = 5;

interface ActivityFeedProps {
  userId: string;
}

export default function ActivityFeed({ userId }: ActivityFeedProps) {
  const [items, setItems]       = useState<FeedItem[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(false);
  const [showAll, setShowAll]   = useState(false);

  async function load() {
    setLoading(true);
    setError(false);
    try {
      const data = await getFeed(userId);
      setItems(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const visible     = showAll ? items : items.slice(0, MAX_VISIBLE);
  const hasMore     = items.length > MAX_VISIBLE;
  const hiddenCount = items.length - MAX_VISIBLE;

  return (
    <section className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#22C55E]" />
          <h3 className="text-xl font-bold tracking-tight text-slate-900">Aktivitas Teman</h3>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#22C55E] transition-colors disabled:opacity-40"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-7 h-7 rounded-full border-4 border-[#22C55E] border-t-transparent animate-spin" />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-red-50 border border-red-100 rounded-2xl p-5 text-center text-sm text-red-500 font-medium">
          Gagal memuat aktivitas. Coba refresh.
        </div>
      )}

      {/* Empty */}
      {!loading && !error && items.length === 0 && (
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-8 text-center space-y-1">
          <p className="text-slate-500 text-sm font-medium">Belum ada aktivitas.</p>
          <p className="text-slate-400 text-xs">Follow teman dari Leaderboard!</p>
        </div>
      )}

      {/* Feed list */}
      {!loading && !error && items.length > 0 && (
        <>
          <ul className="space-y-2">
            {visible.map((item) => {
              const name   = item.actor?.display_name || "Scholar";
              const avatar = item.actor?.photo_url ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}&backgroundColor=1e293b`;

              return (
                <li
                  key={item.id}
                  className="flex items-start gap-3 p-3 bg-white border border-slate-100 rounded-2xl hover:border-[#22C55E]/30 transition-colors"
                >
                  <Link href={`/profile/${item.actor_id}`} className="shrink-0">
                    <div className="w-10 h-10 rounded-full bg-slate-900 overflow-hidden border-2 border-white shadow-sm">
                      <Image
                        src={avatar}
                        alt={name}
                        width={40}
                        height={40}
                        unoptimized
                        className="w-full h-full object-cover opacity-80"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 leading-snug">
                      {feedItemText(item)}
                    </p>
                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                      {timeAgo(item.created_at)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Show all / collapse toggle */}
          {hasMore && (
            <button
              onClick={() => setShowAll(v => !v)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl border border-[#E2F0E8] text-sm font-bold text-[#4B6B57] hover:bg-[#DCFCE7] hover:text-[#22C55E] hover:border-[#22C55E]/40 transition-all"
            >
              {showAll ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Sembunyikan
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Lihat Semua Aktivitas
                  <span className="bg-[#DCFCE7] text-[#22C55E] text-[10px] font-black px-2 py-0.5 rounded-full">
                    +{hiddenCount}
                  </span>
                </>
              )}
            </button>
          )}
        </>
      )}
    </section>
  );
}
