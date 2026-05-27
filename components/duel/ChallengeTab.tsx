"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { Swords, Clock, CheckCircle2, XCircle, BellRing, Users } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import {
  getIncomingChallenges,
  getFollowingForChallenge,
  sendChallenge,
  acceptChallenge,
  declineChallenge,
  type DuelChallenge,
} from "@/lib/challenges";
import type { FollowListItem } from "@/lib/social";

type FollowingItem = FollowListItem & { hasPendingChallenge: boolean };

function timeLeft(expiresAt: string): string {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return "Expired";
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  return h > 0 ? `${h}j ${m}m lagi` : `${m}m lagi`;
}

export default function ChallengeTab() {
  const { user, metadata } = useAuth();
  const router = useRouter();

  const [incoming, setIncoming] = useState<DuelChallenge[]>([]);
  const [following, setFollowing] = useState<FollowingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!user) return;
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function loadData() {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [inc, fol] = await Promise.all([
        getIncomingChallenges(user.uid),
        getFollowingForChallenge(user.uid),
      ]);
      setIncoming(inc);
      setFollowing(fol);
    } catch (e: any) {
      // Table might not exist yet — show friendly message
      if (e?.code === "42P01" || e?.message?.includes("relation") || e?.message?.includes("does not exist")) {
        setError("migration");
      } else {
        setError("general");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleAccept(challenge: DuelChallenge) {
    startTransition(async () => {
      try {
        const duelId = await acceptChallenge(challenge.id, challenge.challenger_id, metadata);
        router.push(`/duel/${duelId}`);
      } catch (e) {
        console.error("[CHALLENGE] Accept failed:", e);
      }
    });
  }

  function handleDecline(challengeId: string) {
    startTransition(async () => {
      try {
        await declineChallenge(challengeId);
        setIncoming((prev) => prev.filter((c) => c.id !== challengeId));
      } catch (e) {
        console.error("[CHALLENGE] Decline failed:", e);
      }
    });
  }

  function handleSend(targetId: string) {
    startTransition(async () => {
      try {
        await sendChallenge(targetId);
        setFollowing((prev) =>
          prev.map((u) => (u.id === targetId ? { ...u, hasPendingChallenge: true } : u))
        );
      } catch (e: any) {
        if (e?.message === "ALREADY_PENDING") return;
        console.error("[CHALLENGE] Send failed:", e);
      }
    });
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (error === "migration") {
    return (
      <div className="text-center py-16 space-y-3 max-w-xs mx-auto">
        <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto">
          <Swords className="w-7 h-7 text-amber-500" />
        </div>
        <h3 className="font-black text-slate-900">Migration Belum Dijalankan</h3>
        <p className="text-slate-500 text-sm">
          Jalankan <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono">004_social_layer.sql</code> di Supabase SQL Editor untuk mengaktifkan fitur Challenge.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">

      {/* ── Incoming challenges ─────────────────────────────── */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <BellRing className="w-4 h-4 text-indigo-600" />
          <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest">
            Tantangan Masuk
          </h3>
          {incoming.length > 0 && (
            <span className="ml-1 min-w-5 h-5 px-1.5 bg-indigo-600 text-white text-[10px] font-black rounded-full flex items-center justify-center">
              {incoming.length}
            </span>
          )}
        </div>

        {incoming.length === 0 ? (
          <div className="bg-slate-50 rounded-2xl p-6 text-center text-slate-400 border border-slate-100">
            <p className="text-sm font-medium">Tidak ada tantangan masuk saat ini.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {incoming.map((challenge) => {
              const name = challenge.challenger?.display_name || "Scholar";
              const avatar =
                (challenge.challenger as any)?.photo_url ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}&backgroundColor=1e293b`;

              return (
                <li
                  key={challenge.id}
                  className="flex items-center gap-4 p-4 bg-indigo-50 border border-indigo-100 rounded-2xl"
                >
                  <div className="w-12 h-12 rounded-full bg-slate-900 overflow-hidden border-2 border-white shadow-sm shrink-0">
                    <Image src={avatar} alt={name} width={48} height={48} unoptimized
                      className="w-full h-full object-cover opacity-80" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 text-sm truncate">{name}</p>
                    <p className="text-[11px] text-indigo-500 font-medium flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      {timeLeft(challenge.expires_at)}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleDecline(challenge.id)}
                      disabled={isPending}
                      className="p-2 rounded-xl bg-white border border-red-200 hover:bg-red-50 text-red-500 transition-colors disabled:opacity-50"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleAccept(challenge)}
                      disabled={isPending}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center gap-1.5 transition-colors disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Terima
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* ── Following list — send challenge ─────────────────── */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-4 h-4 text-indigo-600" />
          <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest">
            Tantang Following
          </h3>
        </div>

        {following.length === 0 ? (
          <div className="bg-slate-50 rounded-2xl p-6 text-center text-slate-400 border border-slate-100">
            <p className="text-sm font-medium">Belum follow siapapun. Follow dulu dari Leaderboard!</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {following.map((u) => {
              const name = u.display_name || "Scholar";
              const avatar =
                u.photo_url ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}&backgroundColor=1e293b`;

              return (
                <li
                  key={u.id}
                  className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-2xl hover:border-indigo-100 transition-colors"
                >
                  <div className="w-11 h-11 rounded-full bg-slate-900 overflow-hidden border-2 border-white shadow-sm shrink-0">
                    <Image src={avatar} alt={name} width={44} height={44} unoptimized
                      className="w-full h-full object-cover opacity-80" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 text-sm truncate">{name}</p>
                    <p className="text-[11px] text-slate-400 font-medium">
                      Lv.{u.current_level} · {u.total_points.toLocaleString()} pts
                    </p>
                  </div>
                  <button
                    onClick={() => handleSend(u.id)}
                    disabled={isPending || u.hasPendingChallenge}
                    className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                      u.hasPendingChallenge
                        ? "bg-slate-100 text-slate-400 cursor-default"
                        : "bg-slate-900 hover:bg-indigo-700 text-white active:scale-95"
                    } disabled:opacity-60`}
                  >
                    <Swords className="w-4 h-4" />
                    {u.hasPendingChallenge ? "Menunggu..." : "Tantang"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
