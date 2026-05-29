"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RefreshCw, Users } from "lucide-react";
import { getFeed, timeAgo, feedItemText, type FeedItem } from "@/lib/feed";

interface ActivityFeedProps {
  userId: string;
}

export default function ActivityFeed({ userId }: ActivityFeedProps) {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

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

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-indigo-600" />
          <h3 className="text-xl font-bold tracking-tight text-slate-900">Aktivitas Teman</h3>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors disabled:opacity-40"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-7 h-7 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-50 border border-red-100 rounded-2xl p-5 text-center text-sm text-red-500 font-medium">
          Gagal memuat aktivitas. Coba refresh.
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-8 text-center space-y-1">
          <p className="text-slate-500 text-sm font-medium">Belum ada aktivitas.</p>
          <p className="text-slate-400 text-xs">Follow teman dari Leaderboard!</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <ul className="space-y-2">
          {items.map((item) => {
            const name = item.actor?.display_name || "Scholar";
            const avatar =
              item.actor?.photo_url ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}&backgroundColor=1e293b`;

            return (
              <li
                key={item.id}
                className="flex items-start gap-3 p-3 bg-white border border-slate-100 rounded-2xl hover:border-indigo-100 transition-colors"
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
      )}
    </section>
  );
}
