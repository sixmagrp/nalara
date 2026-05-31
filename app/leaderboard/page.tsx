"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { Trophy, Flame, BrainCircuit, Users, Calendar, Clock, Star } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import StudentCardModal from "@/components/StudentCardModal";
import { motion, AnimatePresence } from "framer-motion";

interface LeaderboardUser {
  id: string;
  name: string;
  score: number;
  points: number;
  currentLevel: number;
  streak: number;
  avatarUrl: string;
  cardConfig?: any;
  isPublicCard?: boolean;
}

type Tab = "alltime" | "monthly" | "daily" | "friends";

const TABS: { id: Tab; label: string; icon: any; desc: string }[] = [
  { id: "alltime",  label: "All Time",  icon: Trophy,   desc: "Total poin sepanjang masa" },
  { id: "monthly",  label: "Monthly",   icon: Calendar, desc: "Soal dikerjakan bulan ini" },
  { id: "daily",    label: "Daily",     icon: Clock,    desc: "Soal dikerjakan hari ini" },
  { id: "friends",  label: "Friends",   icon: Users,    desc: "Mutual followers kamu" },
];

const SCORE_LABEL: Record<Tab, string> = {
  alltime: "PTS",
  monthly: "SOAL",
  daily:   "SOAL",
  friends: "PTS",
};

export default function LeaderboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [leaders, setLeaders] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("alltime");
  const [selectedLeader, setSelectedLeader] = useState<LeaderboardUser | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push("/auth");
  }, [user, authLoading, router]);

  const fetchLeaders = useCallback(async (tab: Tab) => {
    if (!user) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ tab });
      if (tab === "friends") params.set("userId", user.uid);
      const res = await fetch(`/api/leaderboard?${params}`);
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setLeaders(data.leaders || []);
    } catch (e) {
      console.error(e);
      setLeaders([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchLeaders(activeTab);
  }, [activeTab, fetchLeaders]);

  const handleUserClick = (leader: LeaderboardUser) => {
    setSelectedLeader(leader);
    setIsModalOpen(true);
  };

  const formatScore = (score: number, tab: Tab) =>
    tab === "alltime" || tab === "friends"
      ? score.toLocaleString()
      : String(score);

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <BrainCircuit className="w-8 h-8 text-[#22C55E] animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading Hall of Fame...</p>
      </div>
    );
  }

  const activeTabMeta = TABS.find(t => t.id === activeTab)!;

  return (
    <div className="w-full max-w-[900px] mx-auto px-4 py-8 sm:px-6 lg:py-12 space-y-8 pb-24">

      {/* Header */}
      <section>
        <p className="text-xs font-black tracking-[0.2em] text-[#22C55E] uppercase mb-2">Hall of Fame</p>
        <div className="flex items-start justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 leading-tight">
              {activeTab === "alltime"  && "Global Ranking"}
              {activeTab === "monthly"  && "Monthly Champions"}
              {activeTab === "daily"    && "Today's Leaders"}
              {activeTab === "friends"  && "Friend Ranking"}
            </h1>
            <p className="text-slate-500 font-medium mt-2 text-sm">{activeTabMeta.desc}</p>
          </div>
          <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center shadow-inner shrink-0">
            <Trophy className="w-7 h-7 text-amber-500" />
          </div>
        </div>
      </section>

      {/* Tab bar */}
      <div className="flex gap-2 bg-slate-100 p-1.5 rounded-2xl">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-black transition-all ${
              activeTab === id
                ? "bg-white text-[#22C55E] shadow-sm"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{label.split(" ")[0]}</span>
          </button>
        ))}
      </div>

      {/* List */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex justify-center py-24"
          >
            <BrainCircuit className="w-8 h-8 text-[#22C55E]/50 animate-spin" />
          </motion.div>
        ) : leaders.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-center py-24 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200"
          >
            {activeTab === "friends" ? (
              <>
                <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-bold text-sm">Belum ada mutual friends</p>
                <p className="text-slate-400 text-xs mt-1">Follow balik seseorang agar muncul di sini</p>
              </>
            ) : activeTab === "daily" ? (
              <>
                <Clock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-bold text-sm">Belum ada aktivitas hari ini</p>
                <p className="text-slate-400 text-xs mt-1">Jadilah yang pertama mengerjakan soal!</p>
              </>
            ) : (
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No entries found</p>
            )}
          </motion.div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
          >
            {/* Table header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-50 bg-slate-50/60">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Scholar</span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {SCORE_LABEL[activeTab]}
              </span>
            </div>

            <div className="divide-y divide-slate-50">
              {leaders.map((leader, index) => {
                const isCurrentUser = leader.id === user.uid;
                const rank = index + 1;

                // Rank styling
                const rankStyle =
                  rank === 1 ? "text-amber-600 bg-amber-50 ring-2 ring-amber-300 font-black" :
                  rank === 2 ? "text-slate-500 bg-slate-100 ring-2 ring-slate-200 font-bold" :
                  rank === 3 ? "text-orange-600 bg-orange-50 ring-2 ring-orange-200 font-bold" :
                               "text-slate-400 bg-slate-50 font-semibold";

                const rankEmoji = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : null;

                return (
                  <motion.button
                    key={leader.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.025 }}
                    onClick={() => handleUserClick(leader)}
                    className={`w-full flex items-center gap-3 sm:gap-4 px-4 py-3.5 text-left transition-colors group ${
                      isCurrentUser
                        ? "bg-[#f0fdf4] hover:bg-[#dcfce7]"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    {/* Rank */}
                    <div className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-xs ${rankStyle}`}>
                      {rankEmoji || `#${rank}`}
                    </div>

                    {/* Avatar */}
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-sm bg-slate-200">
                      {leader.avatarUrl ? (
                        <Image
                          src={leader.avatarUrl}
                          alt={leader.name}
                          width={44} height={44}
                          unoptimized
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white font-bold text-base bg-gradient-to-br from-[#22C55E] to-[#16A34A]">
                          {(leader.name || "S").charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm truncate">{leader.name}</span>
                        {isCurrentUser && (
                          <span className="text-[9px] bg-[#22C55E] text-white px-1.5 py-0.5 rounded-full font-black shrink-0">YOU</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                          Lv {leader.currentLevel}
                        </span>
                        {leader.streak > 0 && (
                          <span className="flex items-center gap-0.5 text-[10px] text-orange-500 font-bold">
                            <Flame className="w-3 h-3" />{leader.streak}d
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Score */}
                    <div className="text-right shrink-0">
                      <p className="font-black text-[#22C55E] text-base tracking-tight">
                        {formatScore(leader.score, activeTab)}
                      </p>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                        {SCORE_LABEL[activeTab]}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Current user's rank if not in top list */}
      {!loading && leaders.length > 0 && !leaders.find(l => l.id === user.uid) && (
        <div className="flex items-center gap-3 px-4 py-3.5 bg-[#f0fdf4] border-2 border-[#22C55E]/30 rounded-2xl">
          <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-xs text-slate-400 font-semibold shrink-0">
            —
          </div>
          <div className="text-sm font-bold text-slate-500">Kamu belum masuk top ranking ini</div>
          <div className="ml-auto text-xs text-slate-400 font-medium">Terus berlatih!</div>
        </div>
      )}

      <StudentCardModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        targetUser={{
          uid: selectedLeader?.id,
          displayName: selectedLeader?.name,
          photoURL: selectedLeader?.avatarUrl,
        }}
        targetProfile={selectedLeader}
      />
    </div>
  );
}
