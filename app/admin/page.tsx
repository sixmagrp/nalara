"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import StatCard from "@/components/admin/StatCard";
import {
  Users,
  BookOpen,
  Flame,
  Trophy,
  Activity,
  RefreshCw,
} from "lucide-react";
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

interface PlatformStats {
  totalUsers: number;
  totalQuestionsAnswered: number;
  activeStreaks: number;
  totalPoints: number;
  avgAccuracy: number;
}

interface RecentUser {
  uid: string;
  displayName?: string;
  email?: string;
  role?: string;
  createdAt?: any;
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<PlatformStats>({
    totalUsers: 0,
    totalQuestionsAnswered: 0,
    activeStreaks: 0,
    totalPoints: 0,
    avgAccuracy: 0,
  });
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch all users
      const usersSnap = await getDocs(collection(db, "users"));
      const users = usersSnap.docs.map((d) => ({ uid: d.id, ...d.data() })) as any[];

      const totalUsers = users.length;
      const totalQuestionsAnswered = users.reduce(
        (sum, u) => sum + (u.totalQuestionsDone || 0),
        0
      );
      const activeStreaks = users.filter((u) => (u.streakCount || 0) > 0).length;
      const totalPoints = users.reduce(
        (sum, u) => sum + (u.totalPoints || 0),
        0
      );
      const avgAccuracy =
        totalUsers > 0
          ? Math.round(
              users.reduce((sum, u) => sum + (u.accuracy || 0), 0) / totalUsers
            )
          : 0;

      setStats({
        totalUsers,
        totalQuestionsAnswered,
        activeStreaks,
        totalPoints,
        avgAccuracy,
      });

      // Sort recent users by createdAt desc
      const sorted = [...users]
        .sort((a, b) => {
          const ta = a.createdAt?.toDate?.()?.getTime() || 0;
          const tb = b.createdAt?.toDate?.()?.getTime() || 0;
          return tb - ta;
        })
        .slice(0, 8);
      setRecentUsers(sorted);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const ROLE_BADGE: Record<string, string> = {
    admin: "bg-red-500/20 text-red-400 border-red-500/30",
    scholar: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
    user: "bg-slate-500/20 text-slate-400 border-slate-500/30",
  };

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
              Platform Overview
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

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Users"
            value={stats.totalUsers}
            icon={Users}
            color="indigo"
          />
          <StatCard
            label="Questions Answered"
            value={stats.totalQuestionsAnswered}
            icon={BookOpen}
            color="emerald"
          />
          <StatCard
            label="Active Streaks"
            value={stats.activeStreaks}
            icon={Flame}
            color="amber"
          />
          <StatCard
            label="Total Points"
            value={stats.totalPoints}
            icon={Trophy}
            color="violet"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <StatCard
            label="Avg. Accuracy"
            value={`${stats.avgAccuracy}%`}
            icon={Activity}
            color="cyan"
          />
        </div>

        {/* Recent Users */}
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-bold text-white">Recent Registrations</h2>
            <a
              href="/admin/users"
              className="text-xs font-bold text-indigo-400 hover:underline"
            >
              View All →
            </a>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-500 font-semibold">
              Loading users...
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {recentUsers.map((u) => {
                const role = u.role || "scholar";
                const badgeClass =
                  ROLE_BADGE[role] || ROLE_BADGE["scholar"];
                const joinedDate = u.createdAt?.toDate
                  ? u.createdAt.toDate().toLocaleDateString("id-ID")
                  : "—";

                return (
                  <div
                    key={u.uid}
                    className="flex items-center justify-between px-6 py-4 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-sm shrink-0">
                        {(u.displayName || u.email || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-white text-sm">
                          {u.displayName || "—"}
                        </p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${badgeClass}`}
                      >
                        {role}
                      </span>
                      <span className="text-xs text-slate-600 hidden sm:block">
                        {joinedDate}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
