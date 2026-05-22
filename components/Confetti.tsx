"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

interface ConfettiProps {
  /** Trigger key — change this value (e.g. Date.now()) to fire a new burst. */
  trigger: number | null;
  /** Auto-dismiss timer in ms. Default 1500. */
  duration?: number;
  /** Override emoji set. */
  emojis?: string[];
  /** Where confetti bursts from. Default "center". */
  origin?: "center" | "top";
}

const DEFAULT_EMOJIS = ["✨", "🎉", "⭐", "💫", "🌟", "🔥", "💎", "🎊", "⚡", "🏆"];

function createSeededRandom(seed: number) {
  let s = seed;
  return function() {
    const x = Math.sin(s++) * 10000;
    return x - Math.floor(x);
  };
}

/**
 * Full-screen confetti burst that fires when `trigger` changes.
 * Use to celebrate correct answers, level ups, badge unlocks, etc.
 */
export default function Confetti({
  trigger,
  duration = 1500,
  emojis = DEFAULT_EMOJIS,
  origin = "center",
}: ConfettiProps) {
  const particles = useMemo(() => {
    if (!trigger) return [];
    const rand = createSeededRandom(trigger);
    return Array.from({ length: 24 }).map((_, i) => {
      const r1 = rand();
      const r2 = rand();
      const r3 = rand();
      const r4 = rand();
      const r5 = rand();
      const r6 = rand();
      return {
        id: `${trigger}-${i}`,
        emoji: emojis[Math.floor(r1 * emojis.length)],
        angle: (i / 24) * Math.PI * 2 + (r2 - 0.5) * 0.5,
        distance: 200 + r3 * 200,
        rotation: (r4 - 0.5) * 720,
        size: 1 + r5 * 1.2,
        duration: 1 + r6 * 0.6,
      };
    });
  }, [trigger, emojis]);

  if (!trigger || particles.length === 0) return null;

  const originStyle =
    origin === "center"
      ? { top: "50%", left: "50%" }
      : { top: "20%", left: "50%" };

  return (
    <AnimatePresence>
      <div
        key={trigger}
        className="fixed inset-0 z-[400] pointer-events-none overflow-hidden"
      >
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{
              x: 0,
              y: 0,
              opacity: 1,
              scale: 0,
              rotate: 0,
            }}
            animate={{
              x: Math.cos(p.angle) * p.distance,
              y: Math.sin(p.angle) * p.distance + 100, // fall down a bit
              opacity: [1, 1, 0],
              scale: [0, p.size, p.size * 0.7],
              rotate: p.rotation,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: p.duration, ease: "easeOut" }}
            style={{
              position: "absolute",
              ...originStyle,
              fontSize: "32px",
              transform: "translate(-50%, -50%)",
              willChange: "transform, opacity",
            }}
          >
            {p.emoji}
          </motion.div>
        ))}
      </div>
    </AnimatePresence>
  );
}

/**
 * Hook to manage confetti trigger state in a clean way.
 * Returns [trigger, fire] where fire() generates a new trigger key.
 */
export function useConfetti(): [number | null, () => void] {
  const [trigger, setTrigger] = useState<number | null>(null);

  useEffect(() => {
    if (!trigger) return;
    const id = setTimeout(() => setTrigger(null), 1700);
    return () => clearTimeout(id);
  }, [trigger]);

  return [trigger, () => setTrigger(Date.now())];
}
