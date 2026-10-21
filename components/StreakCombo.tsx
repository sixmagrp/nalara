"use client";

import { motion, AnimatePresence } from "framer-motion";
import ModalPortal from "@/components/ModalPortal";
import { Flame, Zap, Trophy } from "lucide-react";

/**
 * Always-visible combo counter during practice.
 * Shows current streak, tier ("On Fire!"), and "X more to next milestone" hint.
 */

export const MILESTONES = [3, 5, 7, 10, 15, 20, 25, 30, 50, 75, 100];

export function getNextMilestone(streak: number): number | null {
  return MILESTONES.find((m) => m > streak) ?? null;
}

export function getStreakTier(streak: number): { label: string; color: string; emoji: string } {
  if (streak >= 100) return { label: "GODLIKE", color: "from-pink-500 to-purple-600", emoji: "👑" };
  if (streak >= 50) return { label: "LEGENDARY", color: "from-purple-500 to-purple-700", emoji: "💎" };
  if (streak >= 30) return { label: "UNSTOPPABLE", color: "from-red-500 to-orange-500", emoji: "🚀" };
  if (streak >= 15) return { label: "ON FIRE", color: "from-orange-500 to-amber-500", emoji: "🔥" };
  if (streak >= 7) return { label: "HEATING UP", color: "from-amber-500 to-yellow-500", emoji: "⚡" };
  if (streak >= 3) return { label: "COMBO", color: "from-yellow-500 to-amber-400", emoji: "✨" };
  return { label: "STREAK", color: "from-slate-400 to-slate-500", emoji: "💪" };
}

interface StreakComboProps {
  streak: number;
  /** Compact mode shows a smaller pill instead of full card. */
  compact?: boolean;
}

export default function StreakCombo({ streak, compact = false }: StreakComboProps) {
  const tier = getStreakTier(streak);
  const next = getNextMilestone(streak);
  const remaining = next ? next - streak : 0;
  const progress = next ? ((streak % next) / next) * 100 : 100;

  // Hide entirely when streak is 0 to reduce noise
  if (streak === 0) return null;

  if (compact) {
    return (
      <AnimatePresence>
        <motion.div
          key={streak}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r ${tier.color} text-white shadow-lg font-black text-sm`}
        >
          {tier.label === "STREAK" ? (
            <Flame className="h-4 w-4" aria-hidden="true" />
          ) : (
            <span>{tier.emoji}</span>
          )}
          <span>{streak}</span>
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <motion.div
      key={streak}
      initial={{ scale: 0.9, opacity: 0, y: 10 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${tier.color} p-4 shadow-xl shadow-orange-200/40`}
    >
      {/* Background pulse */}
      <motion.div
        animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute -right-8 -top-8 w-24 h-24 bg-white/30 rounded-full"
      />

      <div className="relative flex items-center gap-3">
        <motion.div
          animate={{ rotate: [0, -10, 10, -5, 0] }}
          transition={{ duration: 0.5 }}
          className="text-4xl"
        >
          {tier.label === "STREAK" ? (
            <Flame className="h-9 w-9 text-white" aria-hidden="true" />
          ) : (
            tier.emoji
          )}
        </motion.div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-black text-white/80 uppercase tracking-widest">
            {tier.label}
          </p>
          <p className="text-3xl font-black text-white leading-tight">
            {streak} <span className="text-base font-bold text-white/70">in a row</span>
          </p>
        </div>
      </div>

      {next && (
        <div className="relative mt-3">
          <div className="flex justify-between text-[10px] font-black text-white/90 uppercase tracking-wider mb-1.5">
            <span>{remaining} more to milestone</span>
            <span>{streak} / {next}</span>
          </div>
          <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(streak / next) * 100}%` }}
              transition={{ duration: 0.5 }}
              className="h-full bg-white rounded-full"
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}

/**
 * Big celebration card that pops up when a milestone is hit.
 */
interface MilestonePopupProps {
  streak: number;
  onClose: () => void;
}

export function MilestonePopup({ streak, onClose }: MilestonePopupProps) {
  const tier = getStreakTier(streak);

  const messages: Record<number, string> = {
    3: "Triple kill! Lanjutkan momentum!",
    5: "5 berturut-turut! Konsisten banget!",
    7: "LUCKY SEVEN! 🍀 Kamu lagi panas!",
    10: "DOUBLE DIGITS! Tidak ada yang menghentikanmu!",
    15: "FIFTEEN STRAIGHT! On fire literally!",
    20: "TWENTY IN A ROW! Skill issue gak ada di kamus!",
    25: "QUARTER CENTURY! Apakah kamu robot?",
    30: "THIRTY!! 🚀 Ke bulan kita!",
    50: "LIMA PULUH BENAR BERTURUT-TURUT! LEGENDARY!",
    75: "75!! Manusia atau dewa?",
    100: "ONE HUNDRED! 👑 GODLIKE STATUS UNLOCKED!",
  };

  const reward = streak >= 100 ? 1000 : streak >= 50 ? 500 : streak >= 30 ? 200 : streak >= 15 ? 100 : streak >= 10 ? 50 : streak >= 7 ? 25 : streak >= 5 ? 15 : 10;

  return (
    <ModalPortal>
    <AnimatePresence>
      <div className="fixed inset-0 z-[300] flex min-h-[100dvh] w-screen items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/70 backdrop-blur-md"
        />
        <motion.div
          initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className={`relative max-w-sm w-full rounded-3xl bg-gradient-to-br ${tier.color} p-8 text-center shadow-2xl overflow-hidden`}
        >
          {/* Confetti circles */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
              animate={{
                scale: [0, 1, 0],
                x: Math.cos((i / 8) * Math.PI * 2) * 150,
                y: Math.sin((i / 8) * Math.PI * 2) * 150,
                opacity: [1, 1, 0],
              }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
              className="absolute top-1/2 left-1/2 w-3 h-3 bg-white rounded-full"
            />
          ))}

          <motion.div
            animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.8, repeat: 2 }}
            className="text-7xl mb-4 relative"
          >
            {tier.emoji}
          </motion.div>

          <p className="text-[10px] font-black text-white/80 uppercase tracking-[0.3em] mb-1 relative">
            {tier.label}
          </p>
          <h2 className="text-5xl font-black text-white mb-2 relative">
            {streak} STREAK!
          </h2>
          <p className="text-white/90 font-bold text-sm mb-6 relative">
            {messages[streak] || "Keep going!"}
          </p>

          <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-3 mb-6 relative">
            <div className="flex items-center justify-center gap-2 text-white">
              <Trophy className="w-5 h-5" />
              <span className="font-black text-lg">+{reward} 💎 Bonus Gems!</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-white text-slate-900 font-black py-3 rounded-2xl hover:scale-105 active:scale-95 transition-transform relative"
          >
            KEEP GOING! 🚀
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
    </ModalPortal>
  );
}
