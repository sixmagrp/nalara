import React, { useState } from "react";
import { motion } from "framer-motion";
import { Zap, Swords, Award, TrendingUp, ChevronRight, Flame, UserCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import Image from "next/image";

interface LobbyScreenProps {
  userProfile: any;
  stats: {
    wins: number;
    losses: number;
    draws: number;
    total: number;
    streak: number;
  };
  recentDuels: any[];
  onStartMatchmaking: (subtest: string) => void;
  onViewProfile?: (userId: string, profile: any) => void;
}

const SUBTESTS = [
  { id: "Penalaran Umum", label: "Penalaran Umum", icon: "🧠", color: "from-blue-600 to-indigo-600" },
  { id: "Pengetahuan Kuantitatif", label: "P. Kuantitatif", icon: "📊", color: "from-purple-600 to-indigo-600" },
  { id: "Penalaran Matematika", label: "P. Matematika", icon: "📐", color: "from-rose-600 to-indigo-600" },
  { id: "Pemahaman Umum", label: "Pemahaman Umum", icon: "🌍", color: "from-emerald-600 to-indigo-600" },
  { id: "PBM", label: "PBM", icon: "✍️", color: "from-amber-600 to-indigo-600" },
];

export default function LobbyScreen({
  userProfile,
  stats,
  recentDuels,
  onStartMatchmaking,
  onViewProfile,
}: LobbyScreenProps) {
  const [selectedSubtest, setSelectedSubtest] = useState(SUBTESTS[0].id);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 border border-indigo-500/20 p-8 md:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none rotate-12">
          <Swords className="w-64 h-64 text-indigo-400" />
        </div>
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-indigo-500/10 rounded-full blur-[100px]" />
        <div className="absolute -bottom-24 -right-24 w-60 h-60 bg-purple-500/10 rounded-full blur-[100px]" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 fill-indigo-400 animate-pulse text-indigo-400" />
              1v1 Arena Live
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">
              Duel Arena
            </h1>
            <p className="text-slate-400 text-sm md:text-base font-medium max-w-md">
              Tantang siswa lain secara real-time. Selesaikan 10 soal dengan cepat dan tepat untuk mendapatkan bonus XP dan Gems!
            </p>
          </div>

          <div className="flex flex-col items-center gap-4 bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-md w-full md:w-80 shadow-inner">
            <div className="flex items-center justify-between w-full">
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Avg Wait Time</span>
              <span className="text-indigo-400 text-xs font-bold">~15 seconds</span>
            </div>
            <div className="flex items-center justify-between w-full border-b border-white/5 pb-3">
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Players Online</span>
              <span className="text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                128 Online
              </span>
            </div>

            <button
              onClick={() => onStartMatchmaking(selectedSubtest)}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black text-base shadow-lg shadow-indigo-500/30 active:scale-95 transition-all flex items-center justify-center gap-3 relative group overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <span>Mulai Duel</span>
              <Zap className="w-5 h-5 fill-white text-white" />
            </button>
          </div>
        </div>
      </section>

      {/* Subtest Selector */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 tracking-tight">Pilih Subtest:</h3>
        <div className="flex overflow-x-auto gap-3 pb-2 scrollbar-thin scrollbar-thumb-indigo-200 scrollbar-track-transparent">
          {SUBTESTS.map((item) => {
            const isSelected = selectedSubtest === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSelectedSubtest(item.id)}
                className={`flex-shrink-0 px-6 py-3 rounded-full font-bold text-sm transition-all duration-300 active:scale-95 flex items-center gap-2 ${
                  isSelected
                    ? `bg-gradient-to-r ${item.color} text-white shadow-lg shadow-indigo-500/20`
                    : "bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200/50"
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Stats and Recent History Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stats Card */}
        <Card className="p-6 bg-slate-50 border-none space-y-6 lg:col-span-1 shadow-sm">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-200/60 pb-3">Statistik Duel</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white rounded-2xl border border-slate-100 flex flex-col items-center">
              <span className="text-2xl font-black text-slate-900">{stats.wins}/{stats.losses}</span>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">Win/Loss</span>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-100 flex flex-col items-center">
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black text-slate-900">{stats.streak}</span>
                <Flame className={`w-5 h-5 ${stats.streak > 0 ? "text-orange-500 fill-orange-500 animate-bounce" : "text-slate-300"}`} />
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">Win Streak</span>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-100 flex flex-col items-center col-span-2">
              <span className="text-3xl font-black text-indigo-600">{stats.total}</span>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">Total Duels</span>
            </div>
          </div>
        </Card>

        {/* Recent Duels */}
        <Card className="p-6 lg:col-span-2 space-y-6 shadow-sm">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Riwayat Terbaru</h4>
          </div>

          <div className="space-y-4 max-h-[280px] overflow-y-auto pr-1">
            {recentDuels.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center gap-3 text-slate-400">
                <Swords className="w-10 h-10 stroke-[1.5]" />
                <p className="text-xs font-bold">Belum ada riwayat duel. Mulai duel pertamamu!</p>
              </div>
            ) : (
              recentDuels.map((duel) => {
                const isPlayer1 = duel.player_1_id === userProfile?.id || duel.player_1_id === userProfile?.uid;
                const myScore = isPlayer1 ? duel.player_1_score : duel.player_2_score;
                const oppScore = isPlayer1 ? duel.player_2_score : duel.player_1_score;
                const oppProfile = isPlayer1 ? duel.player_2_profile : duel.player_1_profile;
                const oppId = isPlayer1 ? duel.player_2_id : duel.player_1_id;
                const opponentName = oppProfile?.displayName || "Opponent";
                const opponentAvatar = oppProfile?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${opponentName}`;

                const isWin = duel.winner_id === userProfile?.id || duel.winner_id === userProfile?.uid;
                const isDraw = duel.status === "finished" && !duel.winner_id;
                const isLoss = duel.status === "finished" && duel.winner_id && !isWin;

                let resultPill = null;
                if (isWin) {
                  resultPill = <span className="px-2 py-0.5 rounded-md text-[9px] font-black bg-emerald-500/10 text-emerald-600">WIN</span>;
                } else if (isLoss) {
                  resultPill = <span className="px-2 py-0.5 rounded-md text-[9px] font-black bg-rose-500/10 text-rose-600">LOSS</span>;
                } else if (isDraw) {
                  resultPill = <span className="px-2 py-0.5 rounded-md text-[9px] font-black bg-slate-500/10 text-slate-500">DRAW</span>;
                }

                return (
                  <button
                    key={duel.id}
                    onClick={() => oppId && onViewProfile?.(oppId, oppProfile)}
                    className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/80 rounded-2xl transition-all duration-300 border border-slate-100 hover:border-indigo-100 group text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full border border-indigo-200 overflow-hidden relative bg-white">
                        <Image
                          src={opponentAvatar}
                          alt={opponentName}
                          width={40}
                          height={40}
                          className="object-cover w-full h-full"
                          unoptimized
                        />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-sm truncate max-w-[120px] sm:max-w-[200px] group-hover:text-indigo-600 transition-colors">
                          {opponentName}
                        </p>
                        <p className="text-[10px] font-medium text-slate-400">{duel.subtest}</p>
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-3">
                      <div className="flex flex-col items-end gap-1">
                        <p className="font-bold font-mono text-sm text-slate-700">
                          {myScore ?? 0} : {oppScore ?? 0}
                        </p>
                        {resultPill}
                      </div>
                      <UserCircle className="w-4 h-4 text-slate-300 group-hover:text-indigo-400 transition-colors shrink-0" />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
