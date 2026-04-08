"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { BADGE_REGISTRY, evaluateUnlockedBadges, BadgeTier, BadgeCategory } from "@/lib/badges";
import { Loader2, ArrowLeft, Trophy, Lock } from "lucide-react";
import Link from "next/link";

export default function BadgesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    async function fetchUserData() {
      if (!user) return;
      try {
        const docSnap = await getDoc(doc(db, "users", user.uid));
        if (docSnap.exists()) {
          const data = docSnap.data();
          const earned = evaluateUnlockedBadges(data);
          setUnlockedIds(earned);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchUserData();
  }, [user]);

  if (authLoading || !user || loading) {
    return (
      <div className="min-h-screen bg-[#faf8ff] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
        <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">Opening Almanac...</p>
      </div>
    );
  }

  // Group badges by category
  const categories: BadgeCategory[] = ['Streak', 'Economy', 'Level', 'Grind', 'Accuracy', 'Mastery', 'Tryout', 'Secret'];
  
  const getTierStyles = (tier: BadgeTier, isUnlocked: boolean) => {
    if (!isUnlocked) {
      return {
        bg: 'bg-slate-900',
        border: 'border-slate-800',
        text: 'text-slate-600',
        iconBg: 'bg-slate-800',
        glow: 'none'
      };
    }

    switch (tier) {
      case 'Bronze': return { bg: 'bg-gradient-to-br from-amber-700 to-amber-900', border: 'border-amber-600/50', text: 'text-amber-100', iconBg: 'bg-amber-600/30', glow: '0 0 15px rgba(217, 119, 6, 0.3)' };
      case 'Silver': return { bg: 'bg-gradient-to-br from-slate-300 to-slate-500', border: 'border-slate-300/50', text: 'text-slate-900', iconBg: 'bg-white/40', glow: '0 0 20px rgba(148, 163, 184, 0.5)' };
      case 'Gold': return { bg: 'bg-gradient-to-br from-yellow-400 to-orange-500', border: 'border-yellow-300/50', text: 'text-yellow-950', iconBg: 'bg-white/40', glow: '0 0 25px rgba(234, 179, 8, 0.6)' };
      case 'Platinum': return { bg: 'bg-gradient-to-br from-cyan-200 to-blue-400', border: 'border-white/60', text: 'text-blue-950', iconBg: 'bg-white/50', glow: '0 0 30px rgba(56, 189, 248, 0.7)' };
      case 'Cosmic': return { bg: 'bg-gradient-to-br from-indigo-900 via-purple-900 to-black', border: 'border-purple-500/50', text: 'text-purple-100', iconBg: 'bg-purple-500/30', glow: '0 0 40px rgba(168, 85, 247, 0.8)' };
      default: return { bg: 'bg-indigo-600', border: 'border-indigo-400', text: 'text-white', iconBg: 'bg-white/20', glow: 'none' };
    }
  };

  return (
    <div className="min-h-full bg-[#0b0f19] text-slate-200 pb-20 selection:bg-indigo-500/30">
      <div className="w-full max-w-[1240px] mx-auto px-6 py-10 md:px-10 lg:py-14 space-y-10">
        
        <header className="mb-12">
          <p className="text-xs font-black tracking-[0.2em] text-indigo-400 uppercase mb-2">Supreme Trophies</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight flex items-center gap-3">
                Badge Almanac
              </h1>
              <p className="text-slate-400 mt-3 font-medium text-base max-w-md leading-relaxed">
                Discover and collect all 33 Supreme Trophies. Each badge represents a milestone in your mathematical evolution.
              </p>
            </div>
            <div className="text-left md:text-right shrink-0">
               <div className="text-4xl font-black text-white tracking-tighter">{unlockedIds.length} <span className="text-slate-500 text-2xl font-bold">/ 33</span></div>
               <div className="text-[10px] font-black tracking-[0.2em] text-indigo-400 uppercase mt-1">Unlocked Trophies</div>
            </div>
          </div>
        </header>

        <div className="space-y-16">
          {categories.map((category) => {
            const badgesInCategory = BADGE_REGISTRY.filter(b => b.category === category);
            if (badgesInCategory.length === 0) return null;

            return (
              <section key={category}>
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                  <span className="w-8 h-[2px] bg-indigo-500/50 block"></span>
                  {category} Evolution
                  <span className="w-full h-[1px] bg-gradient-to-r from-indigo-500/50 to-transparent block flex-1"></span>
                </h2>
                
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {badgesInCategory.map((badge) => {
                    const isUnlocked = unlockedIds.includes(badge.id);
                    const styles = getTierStyles(badge.tier, isUnlocked);
                    
                    return (
                      <div 
                        key={badge.id}
                        className={`relative rounded-3xl p-5 aspect-[4/5] flex flex-col items-center justify-center text-center overflow-hidden border transition-all duration-500 ${styles.bg} ${styles.border} ${isUnlocked ? 'hover:scale-105 hover:-translate-y-2 group cursor-pointer z-10' : 'opacity-70 grayscale-[0.5]'}`}
                        style={{ boxShadow: isUnlocked ? styles.glow : 'none' }}
                      >
                        {/* Shimmer effect for unlocked */}
                        {isUnlocked && <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none -translate-x-full group-hover:animate-shimmer" />}
                        
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-inner border border-white/10 ${styles.iconBg} ${!isUnlocked ? 'opacity-20 flex-col' : ''}`}>
                          {isUnlocked ? badge.icon : <Lock className="w-6 h-6 text-slate-500" />}
                        </div>
                        
                        <div className="space-y-1 z-10">
                          <h3 className={`font-black text-[13px] leading-tight ${styles.text} ${!isUnlocked ? 'blur-[2px] select-none text-transparent bg-clip-text bg-slate-600' : ''}`}>
                            {isUnlocked ? badge.title : '???'}
                          </h3>
                          <p className={`text-[10px] font-bold tracking-widest uppercase opacity-70 ${styles.text}`}>
                            {badge.tier}
                          </p>
                        </div>

                        {/* Hover Overlay with Requirements */}
                        <div className={`absolute inset-0 bg-black/90 p-4 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none text-white`}>
                          <p className="text-xs font-medium text-slate-400 mb-2">{badge.description}</p>
                          <div className="text-[11px] bg-white/10 p-2 rounded-lg border border-white/10 w-full" dangerouslySetInnerHTML={{ __html: badge.requirementHtml }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
