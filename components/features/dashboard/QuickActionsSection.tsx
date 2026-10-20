"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  BrainCircuit, Target, Trophy, Zap, BarChart3,
  ArrowUpRight, ChevronLeft, ChevronRight,
} from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useDraggableScroll } from "@/hooks/use-draggable-scroll";

export default function QuickActionsSection() {
  const { t } = useLanguage();
  const { containerRef: sliderRef, didDrag, canScrollLeft, canScrollRight,
          checkScroll, onMouseDown, onMouseMove, onMouseUp } = useDraggableScroll();
  const router = useRouter();

  // Re-check after a brief delay to ensure content is fully measured
  useEffect(() => {
    const timer = setTimeout(checkScroll, 100);
    return () => clearTimeout(timer);
  }, [checkScroll]);

  const handleCardClick = (e: React.MouseEvent, href: string) => {
    if (didDrag.current) {
      e.preventDefault();
    } else {
      router.push(href);
    }
  };

  const actions = [
    { href: "/assistant",   icon: BrainCircuit, label: "Asisten UTBK",         sub: "Tanya tutor AI NALARA",   iconBg: "bg-[#E0F2FE]",    iconColor: "text-[#0EA5E9]", featured: false },
    { href: "/practice",    icon: BrainCircuit, label: t('common.practice'),    sub: t('dashboard.jumpIn'),        iconBg: "bg-[#DCFCE7]",    iconColor: "text-[#22C55E]", featured: false },
    { href: "/tryout",      icon: Target,       label: t('common.tryout'),       sub: t('dashboard.irtSystem'),     iconBg: "bg-[#E0F2FE]",    iconColor: "text-[#0EA5E9]", featured: false },
    { href: "/leaderboard", icon: Trophy,       label: t('common.leaderboard'),  sub: t('dashboard.globalRanking'), iconBg: "bg-amber-50",     iconColor: "text-amber-500",  featured: false },
    { href: "/duel",        icon: Zap,          label: "Duel 1v1",               sub: "Tantang siswa lain",          iconBg: "bg-[#22C55E]/20", iconColor: "text-green-300",  featured: true  },
    { href: "/mastery",     icon: BarChart3,    label: t('common.mastery'),      sub: t('dashboard.trackProgress'), iconBg: "bg-[#DCFCE7]",    iconColor: "text-[#22C55E]", featured: false },
  ];

  return (
    <div className="md:col-span-3 relative group">
      {/* Scroll edge indicators */}
      <AnimatePresence>
        {canScrollLeft && (
          <motion.div
            key="qa-left-indicator"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 pointer-events-none"
          >
            <div className="bg-white/40 backdrop-blur-md p-2 rounded-r-xl border-y border-r border-white/20 shadow-lg shadow-green-100/10">
              <ChevronLeft className="w-5 h-5 text-[#22C55E] opacity-50" />
            </div>
          </motion.div>
        )}
        {canScrollRight && (
          <motion.div
            key="qa-right-indicator"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 pointer-events-none"
          >
            <div className="bg-white/40 backdrop-blur-md p-2 rounded-l-xl border-y border-l border-white/20 shadow-lg shadow-green-100/10">
              <ChevronRight className="w-5 h-5 text-[#22C55E] opacity-50" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        ref={sliderRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onScroll={checkScroll}
        className="flex gap-3 overflow-x-auto cursor-grab active:cursor-grabbing select-none pb-2"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {actions.map(({ href, icon: Icon, label, sub, iconBg, iconColor, featured }, i) => (
          <motion.a
            key={href}
            href={href}
            onClick={(e) => handleCardClick(e, href)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -3, transition: { duration: 0.18 } }}
            className={`min-w-[140px] flex-1 flex flex-col gap-3 p-4 rounded-2xl border transition-shadow cursor-pointer select-none ${
              featured
                ? "bg-[#1A2E1F] border-white/10 hover:shadow-[0_8px_24px_rgba(26,46,31,0.4)]"
                : "bg-white border-[#E2F0E8] hover:border-[#22C55E]/40 hover:shadow-raised"
            }`}
          >
            <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center`}>
              <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
            <div>
              <p className={`font-bold text-sm ${featured ? "text-white" : "text-slate-900"}`}>{label}</p>
              <p className={`text-xs mt-0.5 ${featured ? "text-green-300/60" : "text-slate-400"}`}>{sub}</p>
            </div>
            <ArrowUpRight className={`w-4 h-4 mt-auto self-end ${featured ? "text-[#22C55E]" : "text-slate-300"}`} />
          </motion.a>
        ))}
      </div>
    </div>
  );
}
