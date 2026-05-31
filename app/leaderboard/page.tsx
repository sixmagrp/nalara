"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { Trophy, Flame, BrainCircuit, Users, Calendar, Clock, Crown, Target } from "lucide-react";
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

const TABS: { id: Tab; label: string; icon: any }[] = [
  { id: "alltime", label: "All Time", icon: Trophy },
  { id: "monthly", label: "Monthly",  icon: Calendar },
  { id: "daily",   label: "Daily",    icon: Clock },
  { id: "friends", label: "Friends",  icon: Users },
];

const SCORE_LABEL: Record<Tab, string> = {
  alltime: "PTS", monthly: "PTS", daily: "PTS", friends: "PTS",
};

function Avatar({ user, size = 56, onClick }: { user: LeaderboardUser; size?: number; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className="rounded-full overflow-hidden border-[3px] border-white shadow-lg cursor-pointer shrink-0"
      style={{ width: size, height: size }}
    >
      {user.avatarUrl ? (
        <Image src={user.avatarUrl} alt={user.name} width={size} height={size} unoptimized className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#22C55E] to-[#16A34A] text-white font-black" style={{ fontSize: size * 0.35 }}>
          {(user.name || "S").charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}

// Podium block for top 3
function PodiumCard({ user, rank, onSelect }: { user: LeaderboardUser; rank: 1 | 2 | 3; onSelect: () => void }) {
  const isFirst = rank === 1;

  const podiumColors = {
    1: { block: "from-amber-400 to-amber-500",  shadow: "shadow-amber-300/60",  height: "h-24", avatarSize: 72, ring: "ring-amber-300" },
    2: { block: "from-slate-300 to-slate-400",  shadow: "shadow-slate-300/40",  height: "h-16", avatarSize: 60, ring: "ring-slate-300" },
    3: { block: "from-orange-300 to-orange-400", shadow: "shadow-orange-200/50", height: "h-12", avatarSize: 56, ring: "ring-orange-300" },
  }[rank];

  const medalEmoji = ["🥇","🥈","🥉"][rank - 1];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank * 0.1, type: "spring", stiffness: 300, damping: 24 }}
      className={`flex flex-col items-center ${isFirst ? "order-2" : rank === 2 ? "order-1" : "order-3"}`}
    >
      {/* Crown for 1st */}
      {isFirst && (
        <motion.div
          animate={{ rotate: [-8, 8, -8], y: [0, -3, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="mb-1"
        >
          <Crown className="w-7 h-7 text-amber-300 drop-shadow-[0_0_8px_rgba(253,230,138,0.8)]" />
        </motion.div>
      )}

      {/* Avatar */}
      <div className={`ring-4 ${podiumColors.ring} rounded-full mb-2 ${isFirst ? "" : "mt-4"}`}>
        <Avatar user={user} size={podiumColors.avatarSize} onClick={onSelect} />
      </div>

      {/* Name */}
      <p className="text-white font-black text-xs text-center max-w-[80px] truncate leading-tight">{user.name}</p>

      {/* Score badge */}
      <div className="mt-1 mb-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-2.5 py-0.5">
        <span className="text-white font-black text-[10px]">{user.score.toLocaleString()} {SCORE_LABEL["alltime"]}</span>
      </div>

      {/* Podium block */}
      <div className={`w-20 ${podiumColors.height} bg-gradient-to-b ${podiumColors.block} rounded-t-xl ${podiumColors.shadow} shadow-md flex items-center justify-center`}>
        <span className="text-white/80 font-black text-2xl">{rank}</span>
      </div>
    </motion.div>
  );
}

function LeaderRow({ leader, rank, isCurrentUser, delay, onClick, scoreLabel }: {
  leader: LeaderboardUser; rank: number; isCurrentUser: boolean;
  delay: number; onClick: () => void; scoreLabel: string;
}) {
  return (
    <motion.button
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors group ${
        isCurrentUser ? "bg-[#f0fdf4] hover:bg-[#dcfce7]" : "hover:bg-slate-50"
      }`}
    >
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isCurrentUser ? "bg-[#22C55E] text-white" : "bg-slate-100 text-slate-400"}`}>
        {rank}
      </div>
      <Avatar user={leader} size={40} onClick={onClick} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-sm text-slate-900 truncate">{leader.name}</span>
          {isCurrentUser && <span className="text-[9px] bg-[#22C55E] text-white px-1.5 py-0.5 rounded-full font-black shrink-0">YOU</span>}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[10px] text-slate-400 font-bold">Lv {leader.currentLevel}</span>
          {leader.streak > 0 && (
            <span className="flex items-center gap-0.5 text-[10px] text-orange-500 font-bold">
              <Flame className="w-3 h-3" />{leader.streak}d
            </span>
          )}
        </div>
      </div>
      <div className="text-right shrink-0">
        <p className="font-black text-[#22C55E] text-sm">{leader.score.toLocaleString()}</p>
        <p className="text-[9px] font-black text-slate-300 uppercase tracking-wide">{scoreLabel}</p>
      </div>
    </motion.button>
  );
}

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
    } catch {
      setLeaders([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchLeaders(activeTab); }, [activeTab, fetchLeaders]);

  const handleUserClick = (leader: LeaderboardUser) => {
    setSelectedLeader(leader);
    setIsModalOpen(true);
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <BrainCircuit className="w-8 h-8 text-[#22C55E] animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading Hall of Fame...</p>
      </div>
    );
  }

  const top3 = leaders.slice(0, 3);
  const top10 = leaders.slice(3, 10); // rank 4–10

  // Zone of competition: 5 above + 5 below user's position (excluding overlap with top 10)
  const userRank = leaders.findIndex(l => l.id === user.uid); // 0-indexed
  const zoneStart = Math.max(10, userRank - 5); // never overlap top 10
  const zoneEnd = Math.min(leaders.length, userRank + 6);
  const zone = userRank > 9 ? leaders.slice(zoneStart, zoneEnd) : [];

  return (
    <div className="w-full max-w-[700px] mx-auto pb-24">

      {/* ── Hero / Podium section ── */}
      <div
        className="relative rounded-b-[2.5rem] overflow-hidden px-4 pt-8 pb-0"
        style={{ background: "linear-gradient(160deg, #1A2E1F 0%, #22C55E 60%, #16A34A 100%)" }}
      >
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-8 w-32 h-32 bg-[#22C55E]/20 rounded-full blur-xl pointer-events-none" />

        {/* Tab bar */}
        <div className="flex gap-1.5 bg-white/10 backdrop-blur-sm p-1 rounded-2xl mb-8 relative z-10">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-1 rounded-xl text-[11px] font-black transition-all ${
                activeTab === id
                  ? "bg-white text-[#22C55E] shadow-sm"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{label.split(" ")[0]}</span>
            </button>
          ))}
        </div>

        {/* Podium */}
        <AnimatePresence mode="wait">
          {loading ? (
            <div className="flex justify-center py-16">
              <BrainCircuit className="w-8 h-8 text-white/50 animate-spin" />
            </div>
          ) : top3.length >= 3 ? (
            /* ── Full 3-person podium ── */
            <motion.div
              key={activeTab + "-podium3"}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex items-end justify-center gap-3 sm:gap-6 relative z-10"
            >
              {[top3[1], top3[0], top3[2]].map((u, visualIdx) => {
                const rank = (visualIdx === 0 ? 2 : visualIdx === 1 ? 1 : 3) as 1 | 2 | 3;
                return <PodiumCard key={u.id} user={u} rank={rank} onSelect={() => handleUserClick(u)} />;
              })}
            </motion.div>
          ) : top3.length === 2 ? (
            /* ── 2-person podium ── */
            <motion.div
              key={activeTab + "-podium2"}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex items-end justify-center gap-6 relative z-10"
            >
              <PodiumCard user={top3[1]} rank={2} onSelect={() => handleUserClick(top3[1])} />
              <PodiumCard user={top3[0]} rank={1} onSelect={() => handleUserClick(top3[0])} />
            </motion.div>
          ) : top3.length === 1 ? (
            /* ── Solo champion ── */
            <motion.div
              key={activeTab + "-podium1"}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center pb-6 relative z-10"
            >
              <motion.div animate={{ rotate: [-8, 8, -8], y: [0, -3, 0] }} transition={{ duration: 3, repeat: Infinity }}>
                <Crown className="w-8 h-8 text-amber-300 drop-shadow-[0_0_8px_rgba(253,230,138,0.8)] mb-2" />
              </motion.div>
              <div className="ring-4 ring-amber-300 rounded-full mb-3">
                <Avatar user={top3[0]} size={80} onClick={() => handleUserClick(top3[0])} />
              </div>
              <p className="text-white font-black text-base">{top3[0].name}</p>
              <div className="mt-1 mb-4 bg-white/20 border border-white/30 rounded-full px-3 py-1">
                <span className="text-white font-black text-xs">{top3[0].score.toLocaleString()} PTS</span>
              </div>
              <div className="w-28 h-20 bg-gradient-to-b from-amber-400 to-amber-500 rounded-t-xl flex items-center justify-center shadow-lg shadow-amber-300/50">
                <span className="text-white/80 font-black text-3xl">1</span>
              </div>
            </motion.div>
          ) : (
            <div className="py-12 text-center text-white/50 text-sm font-medium">Belum ada aktivitas</div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Rest of the list (rank 4–10) ── */}
      <div className="px-4 mt-4 space-y-4">
        <AnimatePresence mode="wait">
          {!loading && top10.length > 0 && (
            <motion.div
              key={activeTab + "-top10"}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
            >
              <div className="divide-y divide-slate-50">
                {top10.map((leader, idx) => {
                  const rank = idx + 4;
                  const isCurrentUser = leader.id === user.uid;
                  return <LeaderRow key={leader.id} leader={leader} rank={rank} isCurrentUser={isCurrentUser} delay={idx * 0.02} onClick={() => handleUserClick(leader)} scoreLabel={SCORE_LABEL[activeTab]} />;
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Zone of Competition ── */}
        <AnimatePresence mode="wait">
          {!loading && zone.length > 0 && (
            <motion.div
              key={activeTab + "-zone"}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {/* Separator */}
              <div className="flex items-center gap-3 py-2">
                <div className="flex-1 h-px bg-slate-100" />
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#DCFCE7] rounded-full border border-[#bbf7d0]">
                  <Target className="w-3 h-3 text-[#22C55E]" />
                  <span className="text-[10px] font-black text-[#15803d] uppercase tracking-widest">Your Zone</span>
                </div>
                <div className="flex-1 h-px bg-slate-100" />
              </div>

              <div className="bg-white rounded-3xl border border-[#22C55E]/20 shadow-sm overflow-hidden">
                <div className="divide-y divide-slate-50">
                  {zone.map((leader, idx) => {
                    const rank = zoneStart + idx + 1;
                    const isCurrentUser = leader.id === user.uid;
                    return <LeaderRow key={leader.id} leader={leader} rank={rank} isCurrentUser={isCurrentUser} delay={idx * 0.02} onClick={() => handleUserClick(leader)} scoreLabel={SCORE_LABEL[activeTab]} />;
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty state */}
        {!loading && leaders.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-16 bg-white rounded-3xl border-2 border-dashed border-slate-200"
          >
            {activeTab === "friends" ? (
              <>
                <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-bold text-sm">Belum ada mutual friends</p>
                <p className="text-slate-400 text-xs mt-1">Follow balik seseorang agar muncul di sini</p>
              </>
            ) : (
              <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Belum ada data</p>
            )}
          </motion.div>
        )}

        {/* User not in list at all */}
        {!loading && leaders.length > 0 && userRank === -1 && (
          <div className="flex items-center gap-3 px-4 py-3 bg-[#f0fdf4] border border-[#22C55E]/20 rounded-2xl">
            <span className="text-sm font-bold text-slate-500 flex-1">Kamu belum masuk ranking ini</span>
            <span className="text-xs text-slate-400">Terus berlatih!</span>
          </div>
        )}
      </div>

      <StudentCardModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        targetUser={{ uid: selectedLeader?.id, displayName: selectedLeader?.name, photoURL: selectedLeader?.avatarUrl }}
        targetProfile={selectedLeader}
      />
    </div>
  );
}
