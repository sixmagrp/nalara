"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { RefreshCw, Trophy } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

const DOMAINS = [
  "Penalaran Umum",
  "Pengetahuan Kuantitatif",
  "Pemahaman Umum",
  "PBM",
  "Lit. Bahasa Indonesia",
  "Lit. Bahasa Inggris",
  "Penalaran Matematika",
  "Matematika SMA",
];

interface DomainStat {
  domain: string;
  totalAnswered: number;
  avgProficiency: number;
}

interface TopUser {
  uid: string;
  displayName?: string;
  email?: string;
  totalPoints?: number;
  accuracy?: number;
  streakCount?: number;
  currentLevel?: number;
}

export default function AdminAnalyticsPage() {
  const [domainStats, setDomainStats] = useState<DomainStat[]>([]);
  const [topUsers, setTopUsers] = useState<TopUser[]>([]);
  const [levelDist, setLevelDist] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const usersSnap = await getDocs(collection(db, "users"));
      const users = usersSnap.docs.map((d) => ({
        uid: d.id,
        ...d.data(),
      })) as any[];

      // Domain stats
      const stats: DomainStat[] = DOMAINS.map((domain) => {
        const total = users.reduce((sum, u) => {
          const proficiencies = u.domainProficiency || {};
          return proficiencies[domain] !== undefined ? sum + 1 : sum;
        }, 0);
        const avgProf =
          total > 0
            ? Math.round(
                users.reduce((sum, u) => {
                  const proficiencies = u.domainProficiency || {};
                  return sum + (proficiencies[domain] || 0);
                }, 0) / users.length
              )
            : 0;
        // Count questions answered from progress (approximate from user data)
        const totalAnswered = users.reduce(
          (sum, u) => sum + (u.totalQuestionsDone || 0),
          0
        );
        return { domain, totalAnswered, avgProficiency: avgProf };
      });
      setDomainStats(stats);

      // Top users by points
      const sorted = [...users]
        .sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0))
        .slice(0, 10);
      setTopUsers(sorted);

      // Level distribution
      const dist: Record<number, number> = {};
      for (let i = 1; i <= 10; i++) dist[i] = 0;
      users.forEach((u) => {
        const lvl = u.currentLevel || 1;
        dist[lvl] = (dist[lvl] || 0) + 1;
      });
      setLevelDist(dist);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const maxProf = Math.max(...domainStats.map((d) => d.avgProficiency), 1);

  return (
    <div className="flex h-screen overflow-hidden">
      <AdminSidebar />

      <main className="flex-1 overflow-y-auto p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-indigo-400 uppercase mb-1">
              Admin Panel
            </p>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Analytics
            </h1>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-slate-300 hover:bg-white/10 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Domain Proficiency */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-white">
              Avg. Proficiency by Domain
            </h2>
            {loading ? (
              <div className="text-slate-500 text-sm">Loading...</div>
            ) : (
              <div className="space-y-3">
                {domainStats
                  .sort((a, b) => b.avgProficiency - a.avgProficiency)
                  .map((d) => (
                    <div key={d.domain} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-300 truncate max-w-[70%]">
                          {d.domain}
                        </span>
                        <span className="text-indigo-400">
                          {d.avgProficiency}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 rounded-full transition-all duration-1000"
                          style={{
                            width: `${(d.avgProficiency / 100) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Level Distribution */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-white">User Level Distribution</h2>
            {loading ? (
              <div className="text-slate-500 text-sm">Loading...</div>
            ) : (
              <div className="flex items-end gap-2 h-40">
                {Object.entries(levelDist).map(([lvl, count]) => {
                  const maxCount = Math.max(...Object.values(levelDist), 1);
                  const heightPct = (count / maxCount) * 100;
                  return (
                    <div
                      key={lvl}
                      className="flex-1 flex flex-col items-center gap-1 h-full justify-end group"
                    >
                      <div className="relative w-full flex items-end justify-center h-full">
                        <div
                          className="w-full bg-indigo-600/70 hover:bg-indigo-500 rounded-t-lg transition-all relative group"
                          style={{ height: `${Math.max(heightPct, 4)}%` }}
                        >
                          {count > 0 && (
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-black text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              {count}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="text-[9px] font-black text-slate-600">
                        L{lvl}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Top 10 Leaderboard */}
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-white/10 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-white">Top 10 Users by Points</h2>
          </div>

          {loading ? (
            <div className="py-10 text-center text-slate-500 font-semibold">
              Loading...
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {topUsers.map((u, i) => (
                <div
                  key={u.uid}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-white/5 transition-colors"
                >
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black shrink-0 ${
                      i === 0
                        ? "bg-amber-500/20 text-amber-400"
                        : i === 1
                        ? "bg-slate-400/20 text-slate-300"
                        : i === 2
                        ? "bg-orange-700/20 text-orange-400"
                        : "bg-white/5 text-slate-600"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-sm shrink-0">
                    {(u.displayName || u.email || "U").charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white text-sm truncate">
                      {u.displayName || "—"}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-4 text-right shrink-0">
                    <div className="hidden sm:block text-center">
                      <p className="font-black text-white text-sm">
                        {(u.totalPoints || 0).toLocaleString()}
                      </p>
                      <p className="text-[9px] text-slate-600 uppercase font-bold">
                        Points
                      </p>
                    </div>
                    <div className="hidden sm:block text-center">
                      <p className="font-black text-white text-sm">
                        {Math.round(u.accuracy || 0)}%
                      </p>
                      <p className="text-[9px] text-slate-600 uppercase font-bold">
                        Acc
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="font-black text-white text-sm">
                        🔥 {u.streakCount || 0}
                      </p>
                      <p className="text-[9px] text-slate-600 uppercase font-bold">
                        Streak
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
