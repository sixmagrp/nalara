"use client";

import { motion, AnimatePresence } from "framer-motion";
import { BadgeConfig } from "@/lib/badges";
import ModalPortal from "@/components/ModalPortal";

const TIER_STYLES: Record<string, { gradient: string; glow: string; label: string }> = {
  Bronze:   { gradient: "from-amber-700 via-amber-500 to-yellow-400",    glow: "shadow-amber-400/40",   label: "BRONZE" },
  Silver:   { gradient: "from-slate-500 via-slate-300 to-slate-100",     glow: "shadow-slate-300/40",   label: "SILVER" },
  Gold:     { gradient: "from-yellow-600 via-amber-400 to-yellow-300",   glow: "shadow-yellow-400/50",  label: "GOLD" },
  Platinum: { gradient: "from-cyan-600 via-sky-300 to-cyan-100",         glow: "shadow-cyan-300/50",    label: "PLATINUM" },
  Cosmic:   { gradient: "from-purple-700 via-fuchsia-500 to-pink-400",   glow: "shadow-fuchsia-400/50", label: "COSMIC" },
};

interface BadgeUnlockModalProps {
  badges: BadgeConfig[];
  onClose: () => void;
}

export default function BadgeUnlockModal({ badges, onClose }: BadgeUnlockModalProps) {
  if (!badges.length) return null;

  // Show one badge at a time — the first in the queue
  const badge = badges[0];
  const style = TIER_STYLES[badge.tier] ?? TIER_STYLES.Bronze;

  return (
    <ModalPortal>
      <AnimatePresence>
      <div className="fixed inset-0 z-[400] flex min-h-[100dvh] w-screen items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          key="badge-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/75 backdrop-blur-md"
        />

        {/* Card */}
        <motion.div
          key={badge.id}
          initial={{ scale: 0.5, opacity: 0, rotate: -8 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ scale: 0.6, opacity: 0, rotate: 8 }}
          transition={{ type: "spring", stiffness: 220, damping: 22 }}
          className={`relative max-w-xs w-full rounded-[2rem] bg-gradient-to-br ${style.gradient} p-8 text-center shadow-2xl ${style.glow} overflow-hidden`}
        >
          {/* Orbiting sparkle particles */}
          {[...Array(10)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
              animate={{
                scale: [0, 1.2, 0],
                x: Math.cos((i / 10) * Math.PI * 2) * 140,
                y: Math.sin((i / 10) * Math.PI * 2) * 140,
                opacity: [1, 0.6, 0],
              }}
              transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.12, ease: "easeOut" }}
              className="absolute top-1/2 left-1/2 w-2.5 h-2.5 bg-white rounded-full"
            />
          ))}

          {/* Tier label */}
          <p className="text-[10px] font-black tracking-[0.35em] text-white/70 uppercase mb-4 relative">
            🏅 Badge Unlocked
          </p>

          {/* Icon */}
          <motion.div
            animate={{ scale: [1, 1.15, 1], rotate: [0, 6, -6, 0] }}
            transition={{ duration: 0.9, repeat: 2 }}
            className="text-7xl mb-5 relative drop-shadow-lg"
          >
            {badge.icon}
          </motion.div>

          {/* Tier chip */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 rounded-full mb-3">
            <span className="text-[10px] font-black text-white/90 tracking-widest uppercase">
              {style.label} Tier
            </span>
          </div>

          {/* Title & desc */}
          <h2 className="text-3xl font-black text-white tracking-tight mb-1 relative drop-shadow">
            {badge.title}
          </h2>
          <p className="text-white/80 text-sm font-medium mb-7 leading-relaxed relative">
            {badge.description}
          </p>

          {/* Requirement */}
          <div className="bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-3 mb-6 relative">
            <p
              className="text-white/90 text-xs font-bold leading-snug"
              dangerouslySetInnerHTML={{ __html: badge.requirementHtml }}
            />
          </div>

          {/* CTA */}
          <button
            onClick={onClose}
            className="w-full bg-white/95 text-slate-900 font-black text-sm py-3.5 rounded-2xl hover:scale-[1.03] active:scale-95 transition-transform shadow-lg relative"
          >
            {badges.length > 1 ? `LANJUT (${badges.length - 1} lagi) →` : "TERUS BERJUANG! 🚀"}
          </button>
        </motion.div>
      </div>
      </AnimatePresence>
    </ModalPortal>
  );
}
