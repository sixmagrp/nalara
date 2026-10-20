"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RefreshCw, ChevronDown, ChevronUp } from "lucide-react";
import { Book, FireFlame, Flash, Group, Medal, Rocket, Trophy, XmarkCircle } from "iconoir-react";
import { getFeed, timeAgo, type FeedItem } from "@/lib/feed";

const MAX_VISIBLE = 5;

interface ActivityFeedProps {
  userId: string;
}

function ActivityMessage({ item }: { item: FeedItem }) {
  const name = item.actor?.display_name || "Scholar";
  const metadata = item.metadata ?? {};
  const iconClass = "w-4 h-4 shrink-0 mt-0.5";

  switch (item.activity_type) {
    case "duel_win":
      return <span className="inline-flex items-start gap-2"><Trophy className={`${iconClass} text-amber-600`} aria-hidden="true" />{name} menang duel melawan {metadata.opponent ?? "lawan"}</span>;
    case "duel_loss":
      return <span className="inline-flex items-start gap-2"><XmarkCircle className={`${iconClass} text-[#53645A]`} aria-hidden="true" />{name} kalah duel melawan {metadata.opponent ?? "lawan"}</span>;
    case "duel_draw":
      return <span className="inline-flex items-start gap-2"><Group className={`${iconClass} text-[#0369A1]`} aria-hidden="true" />{name} seri duel melawan {metadata.opponent ?? "lawan"}</span>;
    case "level_up":
      return <span className="inline-flex items-start gap-2"><Rocket className={`${iconClass} text-[#0369A1]`} aria-hidden="true" />{name} naik ke Level {metadata.level ?? "baru"}!</span>;
    case "badge_earned":
      return <span className="inline-flex items-start gap-2"><Medal className={`${iconClass} text-amber-600`} aria-hidden="true" />{name} mendapat badge {metadata.badge ?? "baru"}</span>;
    case "streak_milestone":
      return <span className="inline-flex items-start gap-2"><FireFlame className={`${iconClass} text-amber-600`} aria-hidden="true" />{name} streak {metadata.days ?? "?"} hari!</span>;
    case "module_completed":
      return <span className="inline-flex items-start gap-2"><Book className={`${iconClass} text-[#15803D]`} aria-hidden="true" />{name} menyelesaikan modul {metadata.module ?? ""}</span>;
    case "followed_you":
      return <span className="inline-flex items-start gap-2"><Group className={`${iconClass} text-[#15803D]`} aria-hidden="true" />{name} mulai mengikutimu</span>;
    default:
      return <span className="inline-flex items-start gap-2"><Flash className={`${iconClass} text-[#53645A]`} aria-hidden="true" />{name} melakukan sesuatu</span>;
  }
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
          <Group className="w-5 h-5 text-[#15803D]" strokeWidth={1.8} aria-hidden="true" />
          <h3 className="text-xl font-bold tracking-tight text-slate-900">Aktivitas Teman</h3>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-1.5 text-sm font-semibold text-[#53645A] hover:text-[#15803D] transition-colors disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} strokeWidth={1.8} aria-hidden="true" />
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
        <div role="alert" className="bg-red-50 border border-red-200 rounded-2xl p-5 text-center text-sm text-red-700 font-medium">
          Gagal memuat aktivitas. Coba refresh.
        </div>
      )}

      {/* Empty */}
      {!loading && !error && items.length === 0 && (
        <div className="bg-[#F0F7F2] border border-[#DDE6DF] rounded-2xl p-8 text-center space-y-1">
          <p className="text-[#3D4D43] text-sm font-medium">Belum ada aktivitas.</p>
          <p className="text-[#53645A] text-sm">Follow teman dari Leaderboard!</p>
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
                  className="flex items-start gap-3 p-3 bg-white border border-[#DDE6DF] rounded-2xl hover:border-[#16A34A]/50 transition-colors"
                >
                  <Link href={`/profile/${item.actor_id}`} aria-label={`Lihat profil ${name}`} className="shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]">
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
                      <ActivityMessage item={item} />
                    </p>
                    <p className="text-xs text-[#53645A] font-medium mt-0.5">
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
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-[#DDE6DF] text-sm font-semibold text-[#3D4D43] hover:bg-[#F0FDF4] hover:text-[#15803D] hover:border-[#16A34A]/50 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
            >
              {showAll ? (
                <>
                  <ChevronUp className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                  Sembunyikan
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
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
