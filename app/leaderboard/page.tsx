"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Trophy, Flame, BrainCircuit } from "lucide-react";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import StudentCardModal from "@/components/StudentCardModal";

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

export default function LeaderboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [leaders, setLeaders] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.push("/auth");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;

    const usersRef = collection(db, "users");
    const q = query(usersRef, orderBy("totalPoints", "desc"), limit(10));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedLeaders: LeaderboardUser[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        const pName = data.displayName || data.email?.split('@')[0] || "Scholar";
        fetchedLeaders.push({
          id: doc.id,
          name: pName,
          points: data.totalPoints || 0,
          currentLevel: data.currentLevel || 1,
          streak: data.streakCount || 0,
          avatarUrl: data.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${pName}&backgroundColor=1e293b`,
          cardConfig: data.cardConfig || { themeId: "default", badgeIds: [] },
          isPublicCard: data.isPublicCard !== false,
        });
      });
      setLeaders(fetchedLeaders);
      setLoading(false);
    }, (error) => {
      console.error("Error listening to leaderboard:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const [selectedLeader, setSelectedLeader] = useState<LeaderboardUser | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleUserClick = (leader: LeaderboardUser) => {
    setSelectedLeader(leader);
    setIsModalOpen(true);
  };

  if (authLoading || !user) return null;

  return (
    <div className="w-full max-w-[1240px] mx-auto px-6 py-10 md:px-10 lg:py-14 space-y-10 font-sans">
      <section className="mb-10 lg:mb-14">
        <p className="text-xs font-black tracking-[0.2em] text-indigo-600 uppercase mb-2">Hall of Fame</p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-tight">
              Global Ranking
            </h1>
            <p className="text-slate-500 font-medium mt-3 max-w-md leading-relaxed">
              Celebrating the most brilliant minds and consistent scholars in the Nalara ecosystem.
            </p>
          </div>
          <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center shadow-inner shrink-0 self-start md:self-auto">
            <Trophy className="w-8 h-8 text-amber-500" />
          </div>
        </div>
      </section>

      {loading ? (
        <div className="flex justify-center py-20">
          <BrainCircuit className="w-8 h-8 text-indigo-300 animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-[2.5rem] p-4 sm:p-6 shadow-[0_20px_40px_rgba(19,27,46,0.06)] border border-slate-100">
          {leaders.length > 0 ? (
            <div className="space-y-3">
              {leaders.map((leader, index) => {
                const isCurrentUser = leader.id === user.uid;
                let rankColor = "text-slate-400 bg-slate-100"; // default
                if (index === 0) rankColor = "text-amber-600 bg-amber-100 ring-2 ring-amber-400 font-black shadow-lg shadow-amber-200";
                if (index === 1) rankColor = "text-slate-600 bg-slate-200 ring-2 ring-slate-300 font-bold shadow-md";
                if (index === 2) rankColor = "text-orange-700 bg-orange-100 ring-2 ring-orange-300 font-bold shadow-sm";

                return (
                  <button 
                    key={leader.id} 
                    onClick={() => handleUserClick(leader)}
                    className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left ${isCurrentUser ? 'bg-indigo-50 border border-indigo-100 ring-1 ring-indigo-500' : 'hover:bg-slate-50 border border-transparent'}`}
                  >
                    <div className={`w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center text-sm ${rankColor}`}>
                      #{index + 1}
                    </div>

                    <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-sm relative bg-slate-800">
                      <Image src={leader.avatarUrl} alt={leader.name} width={48} height={48} unoptimized className="w-full h-full object-cover" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-slate-900 text-sm sm:text-base truncate">
                        {leader.name} {isCurrentUser && <span className="text-[10px] bg-indigo-600 text-white px-2 py-0.5 rounded-full ml-1 align-middle">YOU</span>}
                      </h4>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                          Lvl {leader.currentLevel}
                        </span>
                        {leader.streak > 0 && (
                          <span className="text-xs text-orange-600 font-bold flex items-center gap-0.5">
                            <Flame className="w-3 h-3" /> {leader.streak}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-black text-indigo-600 text-sm sm:text-base">{leader.points.toLocaleString()}</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">PTS</p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-slate-500 font-medium">No scholars ranked yet. Start practicing to be the first!</p>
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