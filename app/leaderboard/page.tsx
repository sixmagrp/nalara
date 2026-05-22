"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Trophy, Flame, BrainCircuit, ChevronRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import StudentCardModal from "@/components/StudentCardModal";
import { MODULES } from "@/lib/modules";
import { motion, AnimatePresence } from "framer-motion";

interface LeaderboardUser {
  id: string;
  name: string;
  points: number;
  currentLevel: number;
  streak: number;
  avatarUrl: string;
  cardConfig?: any;
  isPublicCard?: boolean;
}

const CATEGORIES = [
  { id: "all", label: "Overall", key: "totalPoints" },
  ...MODULES.map(m => ({ id: m.id, label: m.domainKey, key: `domainProficiency.${m.domainKey}` }))
];

export default function LeaderboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [leaders, setLeaders] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);

  useEffect(() => {
    if (!authLoading && !user) router.push("/auth");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    
    let isMounted = true;
    
    const fetchLeaders = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/leaderboard');
        if (!res.ok) throw new Error("Failed to fetch leaders");
        const data = await res.json();
        
        const sorted = data.leaders.sort((a: any, b: any) => {
          const valA = selectedCategory.id === "all" ? a.points : (a.domainProficiency?.[selectedCategory.label] || 0);
          const valB = selectedCategory.id === "all" ? b.points : (b.domainProficiency?.[selectedCategory.label] || 0);
          return valB - valA;
        }).slice(0, 20);

        if (isMounted) {
          setLeaders(sorted.map((item: any) => ({
            ...item,
            points: selectedCategory.id === "all" ? item.points : Math.round(item.domainProficiency?.[selectedCategory.label] || 0)
          })));
        }
      } catch (e) {
        console.error("Error fetching leaderboard:", e);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    
    fetchLeaders();
    
    return () => {
      isMounted = false;
    };
  }, [user, selectedCategory]);

  const [selectedLeader, setSelectedLeader] = useState<LeaderboardUser | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleUserClick = (leader: LeaderboardUser) => {
    setSelectedLeader(leader);
    setIsModalOpen(true);
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <BrainCircuit className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading Hall of Fame...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1240px] mx-auto px-6 py-10 md:px-10 lg:py-14 space-y-10 font-sans pb-20">
      <section className="mb-6">
        <p className="text-xs font-black tracking-[0.2em] text-indigo-600 uppercase mb-2">Hall of Fame</p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-tight">
              {selectedCategory.id === "all" ? "Global Ranking" : selectedCategory.label}
            </h1>
            <p className="text-slate-500 font-medium mt-3 max-w-md leading-relaxed">
              {selectedCategory.id === "all" 
                ? "Celebrating the most brilliant minds and consistent scholars in the Nalara ecosystem."
                : `Ranking the masters of ${selectedCategory.label} based on their mastery level.`}
            </p>
          </div>
          <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center shadow-inner shrink-0 self-start md:self-auto">
            <Trophy className="w-8 h-8 text-amber-500" />
          </div>
        </div>
      </section>

      {/* Category Selection Scrolling Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar -mx-6 px-6">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory.id === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setLoading(true);
                setSelectedCategory(cat);
              }}
              className={`whitespace-nowrap px-6 py-2.5 rounded-full text-xs font-black tracking-wide transition-all ${
                isActive 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 transform scale-105 z-10" 
                  : "bg-white text-slate-500 hover:bg-slate-50 border border-slate-100"
              }`}
            >
              {cat.label.toUpperCase()}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <BrainCircuit className="w-8 h-8 text-indigo-300 animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-[2.5rem] p-4 sm:p-6 shadow-[0_20px_40px_rgba(19,27,46,0.06)] border border-slate-100">
          <div className="flex items-center justify-between px-4 mb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <span>Scholar Path</span>
            <span>{selectedCategory.id === "all" ? "Total Intensity" : "Mastery Level"}</span>
          </div>
          
          {leaders.length > 0 ? (
            <div className="space-y-2">
              {leaders.map((leader, index) => {
                const isCurrentUser = leader.id === user.uid;
                let rankColor = "text-slate-400 bg-slate-50"; 
                if (index === 0) rankColor = "text-amber-600 bg-amber-50 ring-2 ring-amber-400 font-black";
                if (index === 1) rankColor = "text-slate-600 bg-slate-100 ring-2 ring-slate-200 font-bold";
                if (index === 2) rankColor = "text-orange-700 bg-orange-50 ring-2 ring-orange-200 font-bold";

                return (
                  <motion.button 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    key={leader.id} 
                    onClick={() => handleUserClick(leader)}
                    className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left group ${
                      isCurrentUser ? 'bg-indigo-50 border border-indigo-200 ring-1 ring-indigo-500 shadow-sm' : 'hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    <div className={`w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center text-xs sm:text-sm ${rankColor}`}>
                      #{index + 1}
                    </div>

                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-sm relative bg-slate-800">
                      {leader.avatarUrl ? (
                        <Image
                          src={leader.avatarUrl}
                          alt={leader.name}
                          width={48}
                          height={48}
                          unoptimized
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white font-bold text-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                          {(leader.name || "S").charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-slate-900 text-sm sm:text-base truncate flex items-center gap-2">
                        {leader.name} 
                        {isCurrentUser && <span className="text-[9px] bg-indigo-600 text-white px-2 py-0.5 rounded-full font-black">YOU</span>}
                      </h4>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-[10px] text-slate-400 font-black tracking-widest uppercase">
                          LEVEL {leader.currentLevel}
                        </span>
                        {leader.streak > 0 && selectedCategory.id === "all" && (
                          <span className="text-[10px] text-orange-600 font-black flex items-center gap-0.5">
                           <Flame className="w-3 h-3" /> {leader.streak} d
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-4">
                      <div className="shrink-0 min-w-[60px]">
                        <p className="font-black text-indigo-600 text-base sm:text-lg tracking-tight">
                          {selectedCategory.id === "all" 
                            ? leader.points.toLocaleString() 
                            : `${leader.points}%`}
                        </p>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">
                          {selectedCategory.id === "all" ? "PTS" : "MASTERY"}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-400 transition-colors" />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No entries in this sector</p>
            </div>
          )}
        </div>
      )}

      <StudentCardModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        targetUser={{
          uid: selectedLeader?.id,
          displayName: selectedLeader?.name,
          photoURL: selectedLeader?.avatarUrl,
        }}
        targetProfile={selectedLeader}
      />
    </div>
  );
}