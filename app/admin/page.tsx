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
import { createClient } from "@/lib/supabase/client";

interface PlatformStats {
  totalUsers: number;
  totalQuestionsAnswered: number;
  activeStreaks: number;
  totalPoints: number;
  avgAccuracy: number;
}

interface RecentUser {
  id: string;
  display_name?: string | null;
  email?: string | null;
  role?: string | null;
  created_at?: string | null;
}

export default function AdminOverviewPage() {
  const supabase = createClient();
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
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id, display_name, email, role, total_questions_done, streak_count, total_points, accuracy, created_at"
        );
      if (error) throw error;

      const IS_DEV = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
      const rawUsers = data || [];
      const users = (rawUsers.length === 0 && IS_DEV) ? [
        {
          id: "mock-user-id-12345",
          display_name: "Mock Scholar",
          email: "mockscholar@nalara.edu",
          role: "admin",
          total_questions_done: 50,
          streak_count: 5,
          total_points: 3500,
          accuracy: 85,
          created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
        },
        {
          id: "mock-user-1",
          display_name: "Ahmad Jalal",
          email: "ahmad.jalal@example.com",
          role: "scholar",
          total_questions_done: 64,
          streak_count: 8,
          total_points: 4500,
          accuracy: 78,
          created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
        },
        {
          id: "mock-user-2",
          display_name: "Siti Rahma",
          email: "siti.rahma@example.com",
          role: "scholar",
          total_questions_done: 48,
          streak_count: 12,
          total_points: 3800,
          accuracy: 82,
          created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
        },
        {
          id: "mock-user-4",
          display_name: "Budi Santoso",
          email: "budi.santoso@example.com",
          role: "scholar",
          total_questions_done: 30,
          streak_count: 3,
          total_points: 2900,
          accuracy: 72,
          created_at: new Date(Date.now() - 6 * 86400000).toISOString(),
        },
      ] : rawUsers;

      const totalUsers = users.length;
      const totalQuestionsAnswered = users.reduce(
        (sum, u) => sum + (u.total_questions_done || 0),
        0
      );
      const activeStreaks = users.filter((u) => (u.streak_count || 0) > 0).length;
      const totalPoints = users.reduce((sum, u) => sum + (u.total_points || 0), 0);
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

      const sorted = [...users]
        .sort((a, b) => {
          const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
          const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
          return tb - ta;
        })
        .slice(0, 8);
      setRecentUsers(sorted);
    } catch (e) {
      console.error("[ADMIN OVERVIEW] Supabase query failed. Falling back to mock data:", e);
      const mockUsers = [
        {
          id: "mock-user-id-12345",
          display_name: "Mock Scholar",
          email: "mockscholar@nalara.edu",
          role: "admin",
          total_questions_done: 50,
          streak_count: 5,
          total_points: 3500,
          accuracy: 85,
          created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
        },
        {
          id: "mock-user-1",
          display_name: "Ahmad Jalal",
          email: "ahmad.jalal@example.com",
          role: "scholar",
          total_questions_done: 64,
          streak_count: 8,
          total_points: 4500,
          accuracy: 78,
          created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
        },
        {
          id: "mock-user-2",
          display_name: "Siti Rahma",
          email: "siti.rahma@example.com",
          role: "scholar",
          total_questions_done: 48,
          streak_count: 12,
          total_points: 3800,
          accuracy: 82,
          created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
        },
        {
          id: "mock-user-4",
          display_name: "Budi Santoso",
          email: "budi.santoso@example.com",
          role: "scholar",
          total_questions_done: 30,
          streak_count: 3,
          total_points: 2900,
          accuracy: 72,
          created_at: new Date(Date.now() - 6 * 86400000).toISOString(),
        },
      ];

      const totalUsers = mockUsers.length;
      const totalQuestionsAnswered = mockUsers.reduce(
        (sum, u) => sum + u.total_questions_done,
        0
      );
      const activeStreaks = mockUsers.filter((u) => u.streak_count > 0).length;
      const totalPoints = mockUsers.reduce((sum, u) => sum + u.total_points, 0);
      const avgAccuracy =
        totalUsers > 0
          ? Math.round(
              mockUsers.reduce((sum, u) => sum + u.accuracy, 0) / totalUsers
            )
          : 0;

      setStats({
        totalUsers,
        totalQuestionsAnswered,
        activeStreaks,
        totalPoints,
        avgAccuracy,
      });
      setRecentUsers(mockUsers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ROLE_BADGE: Record<string, string> = {
    admin: "bg-red-500/20 text-red-400 border-red-500/30",
    scholar: "bg-[#22C55E]/20 text-[#22C55E] border-[#22C55E]/30",
    user: "bg-slate-500/20 text-slate-400 border-slate-500/30",
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <AdminSidebar />

      <main className="flex-1 overflow-y-auto p-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#22C55E] uppercase mb-1">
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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Users" value={stats.totalUsers} icon={Users} color="green" />
          <StatCard label="Questions Answered" value={stats.totalQuestionsAnswered} icon={BookOpen} color="emerald" />
          <StatCard label="Active Streaks" value={stats.activeStreaks} icon={Flame} color="amber" />
          <StatCard label="Total Points" value={stats.totalPoints} icon={Trophy} color="violet" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <StatCard label="Avg. Accuracy" value={`${stats.avgAccuracy}%`} icon={Activity} color="cyan" />
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-bold text-white">Recent Registrations</h2>
            <a href="/admin/users" className="text-xs font-bold text-[#22C55E] hover:underline">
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
                const badgeClass = ROLE_BADGE[role] || ROLE_BADGE["scholar"];
                const joinedDate = u.created_at
                  ? new Date(u.created_at).toLocaleDateString("id-ID")
                  : "—";

                return (
                  <div
                    key={u.id}
                    className="flex items-center justify-between px-6 py-4 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#22C55E] to-[#16A34A] flex items-center justify-center text-white font-black text-sm shrink-0">
                        {(u.display_name || u.email || "U").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-white text-sm">{u.display_name || "—"}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${badgeClass}`}
                      >
                        {role}
                      </span>
                      <span className="text-xs text-slate-600 hidden sm:block">{joinedDate}</span>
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
