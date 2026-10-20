"use client";

import React, { useState } from "react";
import { BrainElectricity, Book, EditPencil, FireFlame, Flash, Gamepad, Globe, Language, MathBook, StatsUpSquare, Trophy, UserCircle } from "iconoir-react";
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
  { id: "Penalaran Umum",          label: "Penalaran Umum",  icon: BrainElectricity },
  { id: "Pengetahuan Kuantitatif", label: "P. Kuantitatif",  icon: StatsUpSquare },
  { id: "Penalaran Matematika",    label: "P. Matematika",   icon: MathBook },
  { id: "Pemahaman Umum",          label: "Pemahaman Umum",  icon: Globe },
  { id: "PBM",                     label: "PBM",             icon: EditPencil },
  { id: "Lit. Bahasa Indonesia",   label: "Lit. B. Indo",    icon: Book },
  { id: "Lit. Bahasa Inggris",     label: "Lit. B. Inggris", icon: Language },
  { id: "Matematika SMA",          label: "Matematika SMA",  icon: MathBook },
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
      <section className="relative overflow-hidden rounded-3xl bg-white border border-[var(--border)] p-6 sm:p-8 md:p-10 shadow-card">
        {/* Radial glow overlay */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_50%_60%_at_20%_0%,rgba(34,197,94,0.10),transparent)]" />

        <div className="relative z-10 space-y-6">
          {/* Label pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--brand-50)] border border-[var(--brand-200)] text-[var(--brand-800)] text-[11px] font-bold uppercase tracking-wider">
            <Gamepad className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            1v1 Real-time
          </div>

          {/* Title + desc */}
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] mb-2">
              Duel Arena
            </h1>
            <p className="text-[var(--text-secondary)] text-sm font-medium max-w-lg leading-relaxed">
              Tantang siswa lain secara real-time. Selesaikan 10 soal dengan
              cepat dan tepat — pemenang mendapat bonus XP &amp; Gems.
            </p>
          </div>

          {/* Subtest chips */}
          <div className="flex flex-wrap gap-2">
            {SUBTESTS.map((item) => {
              const isSelected = selectedSubtest === item.id;
              const SubtestIcon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedSubtest(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 active:scale-95 ${
                    isSelected
                      ? "bg-[var(--action-primary)] text-white shadow-sm"
                      : "bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:bg-[var(--brand-50)] hover:text-[var(--brand-800)] border border-[var(--border)]"
                  }`}
                >
                  <SubtestIcon className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* CTA row */}
          <div className="flex items-center gap-5 flex-wrap">
            <button
              onClick={() => onStartMatchmaking(selectedSubtest)}
              className="flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[var(--action-primary)] hover:bg-[var(--action-primary-hover)] active:bg-[var(--brand-900)] text-white font-bold text-sm shadow-card active:scale-[0.98] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              <Flash className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
              Mulai Duel
            </button>
            <div className="flex items-center gap-2 text-[var(--text-secondary)] text-xs font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              Pencarian lawan real-time
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats Row ─────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-3">
        {/* Win / Loss */}
        <div className="bg-white rounded-2xl p-4 border border-[var(--border)] shadow-card flex flex-col items-center text-center">
          <span className="text-[22px] font-extrabold text-[var(--text-primary)] leading-tight tracking-tight">
            {stats.wins}
            <span className="text-[var(--neutral-400)] font-semibold">/</span>
            {stats.losses}
          </span>
          <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">
            <Trophy className="w-3.5 h-3.5 text-[var(--reward-700)]" aria-hidden="true" />
            MENANG / KALAH
          </span>
        </div>

        {/* Win Streak */}
        <div className="bg-white rounded-2xl p-4 border border-[var(--border)] shadow-card flex flex-col items-center text-center">
          <div className="flex items-center gap-1.5">
            <span className="text-[22px] font-extrabold text-[var(--text-primary)] leading-tight">
              {stats.streak}
            </span>
            <FireFlame
              className={`w-5 h-5 mb-0.5 ${
                stats.streak > 0
                  ? "text-[var(--reward-700)]"
                  : "text-[var(--neutral-400)]"
              }`}
              aria-hidden="true"
            />
          </div>
          <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mt-1.5">
            STREAK
          </span>
        </div>

        {/* Total Duels */}
        <div className="bg-white rounded-2xl p-4 border border-[var(--border)] shadow-card flex flex-col items-center text-center">
          <span className="text-[22px] font-extrabold text-[var(--brand-800)] leading-tight">
            {stats.total}
          </span>
          <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mt-1.5">
            DUEL
          </span>
        </div>
      </div>
      <p className="-mt-3 text-center text-xs text-[var(--text-secondary)]">Statistik ini dihitung dari maksimal 10 duel terbaru.</p>

      {/* ── Recent Duels ──────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border)]">
          <h4 className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">
            Riwayat Terbaru
          </h4>
        </div>

        <div className="divide-y divide-[var(--border)] max-h-72 overflow-y-auto no-scrollbar">
          {recentDuels.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 gap-3 text-center">
              <Gamepad className="w-8 h-8 text-[var(--neutral-400)]" strokeWidth={1.6} aria-hidden="true" />
              <p className="text-xs font-bold text-[var(--text-secondary)]">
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
                  className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[var(--surface-subtle)] transition-colors group text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--focus-ring)]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-[var(--border)] bg-[var(--surface-subtle)] shrink-0">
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
                      <p className="font-bold text-[var(--text-primary)] text-sm truncate max-w-[120px] sm:max-w-[200px] group-hover:text-[var(--brand-800)] transition-colors">
                        {opponentName}
                      </p>
                      <p className="text-[10px] font-medium text-[var(--text-secondary)]">
                        {duel.subtest}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <p className="font-bold font-mono text-sm text-[var(--text-primary)]">
                      {myScore ?? 0}
                      <span className="text-[var(--neutral-400)] mx-0.5">:</span>
                      {oppScore ?? 0}
                    </p>
                    {isWin  && <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[var(--brand-50)] text-[var(--brand-800)] border border-[var(--brand-200)]">WIN</span>}
                    {isLoss && <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[var(--danger-50)] text-[var(--danger-700)] border border-red-200">LOSS</span>}
                    {isDraw && <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[var(--surface-subtle)] text-[var(--text-secondary)] border border-[var(--border)]">DRAW</span>}
                    <UserCircle className="w-4 h-4 text-[var(--neutral-400)] group-hover:text-[var(--brand-800)] transition-colors" aria-hidden="true" />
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
