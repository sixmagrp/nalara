"use client";

import React, { useState } from "react";
import { Zap, Swords, Flame, UserCircle } from "lucide-react";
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
  { id: "Penalaran Umum",          label: "Penalaran Umum",  icon: "🧠" },
  { id: "Pengetahuan Kuantitatif", label: "P. Kuantitatif",  icon: "📊" },
  { id: "Penalaran Matematika",    label: "P. Matematika",   icon: "📐" },
  { id: "Pemahaman Umum",          label: "Pemahaman Umum",  icon: "🌍" },
  { id: "PBM",                     label: "PBM",             icon: "✍️" },
  { id: "Lit. Bahasa Indonesia",   label: "Lit. B. Indo",    icon: "📖" },
  { id: "Lit. Bahasa Inggris",     label: "Lit. B. Inggris", icon: "🌐" },
  { id: "Matematika SMA",          label: "Matematika SMA",  icon: "➗" },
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
    <div className="w-full max-w-4xl mx-auto px-4 py-6 space-y-5">

      {/* ── Hero Banner ──────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl bg-[#1A2E1F] border border-white/[0.07] p-8 md:p-10">
        {/* Radial glow overlay */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_50%_60%_at_20%_0%,rgba(34,197,94,0.20),transparent)]" />
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_40%_50%_at_80%_100%,rgba(34,197,94,0.10),transparent)]" />

        <div className="relative z-10 space-y-6">
          {/* Label pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/20 text-green-300 text-[11px] font-bold uppercase tracking-wider">
            <Zap className="w-3 h-3 fill-[#22C55E] text-[#22C55E]" />
            1v1 Real-time
          </div>

          {/* Title + desc */}
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white mb-2">
              Duel Arena
            </h1>
            <p className="text-slate-400 text-sm font-medium max-w-lg leading-relaxed">
              Tantang siswa lain secara real-time. Selesaikan 10 soal dengan
              cepat dan tepat — pemenang mendapat bonus XP &amp; Gems.
            </p>
          </div>

          {/* Subtest chips */}
          <div className="flex flex-wrap gap-2">
            {SUBTESTS.map((item) => {
              const isSelected = selectedSubtest === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedSubtest(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 active:scale-95 ${
                    isSelected
                      ? "bg-[#22C55E] text-white shadow-lg shadow-[#22C55E]/30"
                      : "bg-white/[0.07] text-slate-300 hover:bg-white/[0.14] hover:text-white border border-white/10"
                  }`}
                >
                  <span className="leading-none text-base">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* CTA row */}
          <div className="flex items-center gap-5 flex-wrap">
            <button
              onClick={() => onStartMatchmaking(selectedSubtest)}
              className="flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] active:bg-[#15803d] text-white font-black text-sm shadow-lg shadow-[#22C55E]/30 active:scale-95 transition-all duration-150"
            >
              <Zap className="w-4 h-4 fill-white text-white" />
              Mulai Duel
            </button>
            <div className="flex items-center gap-2 text-slate-500 text-xs font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              128 online · ~15s wait
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats Row ─────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-3">
        {/* Win / Loss */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-card flex flex-col items-center text-center">
          <span className="text-[22px] font-black text-slate-900 leading-tight tracking-tight">
            {stats.wins}
            <span className="text-slate-300 font-semibold">/</span>
            {stats.losses}
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1.5">
            WIN / LOSS
          </span>
        </div>

        {/* Win Streak */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-card flex flex-col items-center text-center">
          <div className="flex items-center gap-1.5">
            <span className="text-[22px] font-black text-slate-900 leading-tight">
              {stats.streak}
            </span>
            <Flame
              className={`w-5 h-5 mb-0.5 ${
                stats.streak > 0
                  ? "text-orange-500 fill-orange-500"
                  : "text-slate-200"
              }`}
            />
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1.5">
            WIN STREAK
          </span>
        </div>

        {/* Total Duels */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-card flex flex-col items-center text-center">
          <span className="text-[22px] font-black text-[#22C55E] leading-tight">
            {stats.total}
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1.5">
            TOTAL DUELS
          </span>
        </div>
      </div>

      {/* ── Recent Duels ──────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50">
          <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
            Riwayat Terbaru
          </h4>
        </div>

        <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto no-scrollbar">
          {recentDuels.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 gap-3 text-center">
              <Swords className="w-8 h-8 text-slate-200 stroke-[1.5]" />
              <p className="text-xs font-bold text-slate-400">
                Belum ada riwayat duel. Mulai duel pertamamu!
              </p>
            </div>
          ) : (
            recentDuels.map((duel) => {
              const isPlayer1 =
                duel.player_1_id === userProfile?.id ||
                duel.player_1_id === userProfile?.uid;
              const myScore  = isPlayer1 ? duel.player_1_score : duel.player_2_score;
              const oppScore = isPlayer1 ? duel.player_2_score : duel.player_1_score;
              const oppProfile = isPlayer1 ? duel.player_2_profile : duel.player_1_profile;
              const oppId = isPlayer1 ? duel.player_2_id : duel.player_1_id;
              const opponentName   = oppProfile?.displayName || "Opponent";
              const opponentAvatar =
                oppProfile?.photoURL ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${opponentName}`;

              const isWin  = duel.winner_id === userProfile?.id || duel.winner_id === userProfile?.uid;
              const isDraw = duel.status === "finished" && !duel.winner_id;
              const isLoss = duel.status === "finished" && duel.winner_id && !isWin;

              return (
                <button
                  key={duel.id}
                  onClick={() => oppId && onViewProfile?.(oppId, oppProfile)}
                  className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-slate-50/80 transition-colors group text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-slate-100 bg-slate-100 shrink-0">
                      <Image
                        src={opponentAvatar}
                        alt={opponentName}
                        width={36}
                        height={36}
                        className="w-full h-full object-cover"
                        unoptimized
                      />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-sm truncate max-w-[120px] sm:max-w-[200px] group-hover:text-[#22C55E] transition-colors">
                        {opponentName}
                      </p>
                      <p className="text-[10px] font-medium text-slate-400">
                        {duel.subtest}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <p className="font-black font-mono text-sm text-slate-700">
                      {myScore ?? 0}
                      <span className="text-slate-300 mx-0.5">:</span>
                      {oppScore ?? 0}
                    </p>
                    {isWin  && <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100">WIN</span>}
                    {isLoss && <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-rose-50 text-rose-500 border border-rose-100">LOSS</span>}
                    {isDraw && <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-slate-50 text-slate-500 border border-slate-100">DRAW</span>}
                    <UserCircle className="w-4 h-4 text-slate-300 group-hover:text-[#22C55E] transition-colors" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
