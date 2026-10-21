"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Archery, BrainElectricity, Gym, Trophy as TrophyIcon } from "iconoir-react";
import {
  BarChart3,
  ArrowUpRight, ChevronLeft, ChevronRight, Swords,
} from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useDraggableScroll } from "@/hooks/use-draggable-scroll";

export default function QuickActionsSection() {
  const { t, lang } = useLanguage();
  const reduceMotion = useReducedMotion();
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
    { href: "/assistant",   icon: BrainElectricity, label: lang === "id" ? "Asisten UTBK" : "UTBK Tutor", sub: lang === "id" ? "Tanya tutor belajar NALARA" : "Ask the NALARA study tutor", iconBg: "bg-[#F0F9FF]", iconColor: "text-[#0369A1]", featured: false },
    { href: "/practice",    icon: Gym,              label: t('common.practice'),    sub: t('dashboard.jumpIn'),        iconBg: "bg-[#DCFCE7]",    iconColor: "text-[#15803D]", featured: false },
    { href: "/tryout",      icon: Archery,          label: t('common.tryout'),       sub: t('dashboard.irtSystem'),     iconBg: "bg-[#E0F2FE]",    iconColor: "text-[#0369A1]", featured: false },
    { href: "/leaderboard", icon: TrophyIcon,       label: t('common.leaderboard'),  sub: t('dashboard.globalRanking'), iconBg: "bg-amber-50",     iconColor: "text-[#B45309]",  featured: false },
    { href: "/duel",        icon: Swords,           label: "Duel 1v1",               sub: lang === "id" ? "Tantang siswa lain" : "Challenge another student", iconBg: "bg-amber-50", iconColor: "text-amber-700", featured: true },
    { href: "/mastery",     icon: BarChart3,    label: t('common.mastery'),      sub: t('dashboard.trackProgress'), iconBg: "bg-[#DCFCE7]",    iconColor: "text-[#15803D]", featured: false },
  ];

  return (
    <div className="w-full min-w-0 relative group">
      {/* Scroll edge indicators */}
      <AnimatePresence>
        {canScrollLeft && (
          <motion.div
            key="qa-left-indicator"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.8 }}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 pointer-events-none"
          >
            <div className="bg-white/40 backdrop-blur-md p-2 rounded-r-xl border-y border-r border-white/20 shadow-lg shadow-green-100/10">
              <ChevronLeft className="w-5 h-5 text-[#15803D] opacity-50" />
            </div>
          </motion.div>
        )}
        {canScrollRight && (
          <motion.div
            key="qa-right-indicator"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.8 }}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 pointer-events-none"
          >
            <div className="bg-white/40 backdrop-blur-md p-2 rounded-l-xl border-y border-l border-white/20 shadow-lg shadow-green-100/10">
              <ChevronRight className="w-5 h-5 text-[#15803D] opacity-50" />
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
        role="group"
        aria-label={lang === "id" ? "Aksi cepat dashboard" : "Dashboard quick actions"}
        className="grid grid-flow-col auto-cols-[minmax(10rem,1fr)] lg:auto-cols-[minmax(0,1fr)] gap-3 overflow-x-auto overscroll-x-contain snap-x snap-mandatory cursor-grab active:cursor-grabbing select-none pb-2"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {actions.map(({ href, icon: Icon, label, sub, iconBg, iconColor, featured }, i) => (
          <motion.a
            key={href}
            href={href}
            onClick={(e) => handleCardClick(e, href)}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduceMotion ? { duration: 0 } : { delay: i * 0.04, duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            whileHover={reduceMotion ? undefined : { y: -2, transition: { duration: 0.15 } }}
            draggable={false}
            className={`min-w-0 min-h-[184px] snap-start flex flex-col gap-3 p-4 rounded-2xl border transition-shadow cursor-pointer select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1] ${
              featured
                ? "bg-[#F0FDF4] border-[#BBF7D0] hover:shadow-raised"
                : "bg-white border-[#DDE6DF] hover:border-[#16A34A]/50 hover:shadow-raised"
            }`}
          >
            <div className={`w-11 h-11 ${iconBg} rounded-xl flex items-center justify-center`}>
              <Icon className={`w-5 h-5 ${iconColor}`} strokeWidth={1.8} aria-hidden="true" />
            </div>
            <div>
              <p className="font-bold text-sm text-[#14251A]">{label}</p>
              <p className="text-xs mt-0.5 text-[#53645A]">{sub}</p>
            </div>
            <ArrowUpRight className={`w-4 h-4 mt-auto self-end ${featured ? "text-[#15803D]" : "text-[#53645A]"}`} />
          </motion.a>
        ))}
      </div>
    </div>
  );
}
