"use client";

import { motion } from "framer-motion";
import { BrainCircuit, QrCode, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { CARD_THEMES } from "@/lib/store";
import { BADGE_REGISTRY } from "@/lib/badges";

interface StudentCardProps {
  user: any;
  userProfile: any;
  themeId?: string;
  selectedBadges?: string[];
  noAspect?: boolean;
}

export default function StudentCard({ user, userProfile, themeId = "default", selectedBadges = [], noAspect = false }: StudentCardProps) {
  const theme = CARD_THEMES.find(t => t.id === themeId) || CARD_THEMES[0];
  const displayName = user?.displayName || user?.email?.split("@")[0] || "Scholar";
  const avatarUrl = user?.photoURL || user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}&backgroundColor=1e293b`;
  const scholarId = `NAL-${user?.uid?.substring(0, 8).toUpperCase() || (user?.id?.substring(0,8).toUpperCase()) || "XXXX-XXXX"}`;
  
  const displayBadges = selectedBadges.map(id => BADGE_REGISTRY.find(b => b.id === id)).filter(Boolean);

  return (
    <motion.div
      layout
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`relative w-full max-w-[420px] rounded-[1.25rem] overflow-hidden shadow-2xl ${theme.className} text-white selection:bg-white/30 border border-white/10 ${noAspect ? "" : "sm:aspect-[1.586/1]"}`}
    >
      {/* Decorative Overlays */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#22C55E] rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl" />
      </div>

      <div className="relative h-full flex flex-col p-4 sm:p-5">
        {/* Top Section: Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center border border-white/20">
              <BrainCircuit className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tighter uppercase leading-none">Nalara Academy</h3>
              <p className="text-[8px] font-bold text-white/60 tracking-[0.2em] uppercase mt-0.5">The Intellectual Sanctuary</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
            <ShieldCheck className="w-3 h-3 text-green-300" />
            <span className="text-[10px] font-black tracking-widest uppercase">Verified Scholar</span>
          </div>
        </div>

        {/* Middle Section: Photo & Info */}
        <div className="flex-1 flex gap-4 items-center">
          {/* User Photo */}
          <div className="relative w-24 h-24 sm:w-26 sm:h-26 shrink-0">
            <div className="absolute inset-0 bg-white/20 backdrop-blur-sm rounded-xl border-2 border-white/30 translate-x-1 translate-y-1" />
            <div className="relative w-full h-full rounded-xl bg-slate-900 border border-white overflow-hidden shadow-xl">
              <Image 
                src={avatarUrl} 
                alt={displayName} 
                width={96}
                height={96}
                unoptimized
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* User Details */}
          <div className="flex-1 min-w-0">
            <div className="mb-1">
              <p className="text-[7px] font-bold text-white/50 uppercase tracking-widest mb-0.5">Full Name</p>
              <h4 className="text-base sm:text-lg font-black tracking-tight truncate leading-none uppercase">{displayName}</h4>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[8px] font-bold text-white/50 uppercase tracking-widest mb-0.5">Scholar ID</p>
                <p className="text-xs font-mono font-bold tracking-wider">{scholarId}</p>
              </div>
              <div>
                <p className="text-[8px] font-bold text-white/50 uppercase tracking-widest mb-0.5">Level</p>
                <p className="text-xs font-black tracking-widest uppercase">Rank: {userProfile?.currentLevel || 1}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Badges & QR */}
        <div className="mt-2 pt-3 border-t border-white/10 flex justify-between items-end">
          <div className="flex gap-2">
            {displayBadges.length > 0 ? (
              displayBadges.map((badge, idx) => (
                <div key={idx} className="w-8 h-8 sm:w-9 sm:h-9 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/10 group relative transition-transform hover:scale-110" title={badge?.title}>
                  <span className="text-lg sm:text-xl">{badge?.icon}</span>
                </div>
              ))
            ) : (
              <div className="h-8 flex items-center italic text-white/30 text-[8px] uppercase font-bold tracking-widest">
                No Showcase Badges
              </div>
            )}
          </div>
          
          <div className="flex flex-col items-center">
            <div className="p-1.5 bg-white/20 backdrop-blur-md rounded-xl border border-white/20 shadow-lg">
              <QrCode className="w-7 h-7 text-white opacity-80" />
            </div>
            <p className="text-[5px] font-bold text-white/40 uppercase tracking-widest mt-1">Valid thru 2026</p>
          </div>
        </div>
      </div>
      
      {/* Gloss Effect */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none" />
    </motion.div>
  );
}
