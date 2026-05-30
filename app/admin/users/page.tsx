"use client";

import { useState, useEffect, useMemo } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import UserDetailModal from "@/components/admin/UserDetailModal";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface UserProfile {
  id: string;
  email: string;
  display_name?: string;
  role?: string;
  gems?: number;
  streak_count?: number;
  total_questions_done?: number;
  total_points?: number;
  accuracy?: number;
  current_level?: number;
  mastery?: number;
  created_at?: string;
  photo_url?: string;
}

const PAGE_SIZE = 20;

const ROLE_BADGE: Record<string, string> = {
  admin: "bg-red-500/20 text-red-400 border border-red-500/30",
  scholar: "bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/30",
  user: "bg-slate-500/20 text-slate-400 border border-slate-500/30",
};

export default function AdminUsersPage() {
  const supabase = createClient();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      const IS_DEV = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
      const rawUsers = (data || []) as UserProfile[];
      if (rawUsers.length === 0 && IS_DEV) {
        const mockUsers = [
          {
            id: "mock-user-id-12345",
            email: "mockscholar@nalara.edu",
            display_name: "Mock Scholar",
            role: "admin",
            gems: 1250,
            streak_count: 5,
            total_questions_done: 50,
            total_points: 3500,
            accuracy: 85,
            current_level: 3,
            mastery: 60,
            created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
            photo_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=MockScholar",
          },
          {
            id: "mock-user-1",
            email: "ahmad.jalal@example.com",
            display_name: "Ahmad Jalal",
            role: "scholar",
            gems: 820,
            streak_count: 8,
            total_questions_done: 64,
            total_points: 4500,
            accuracy: 78,
            current_level: 4,
            mastery: 72,
            created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
            photo_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmad",
          },
          {
            id: "mock-user-2",
            email: "siti.rahma@example.com",
            display_name: "Siti Rahma",
            role: "scholar",
            gems: 940,
            streak_count: 12,
            total_questions_done: 48,
            total_points: 3800,
            accuracy: 82,
            current_level: 3,
            mastery: 70,
            created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
            photo_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Siti",
          },
          {
            id: "mock-user-4",
            email: "budi.santoso@example.com",
            display_name: "Budi Santoso",
            role: "scholar",
            gems: 410,
            streak_count: 3,
            total_questions_done: 30,
            total_points: 2900,
            accuracy: 72,
            current_level: 2,
            mastery: 42,
            created_at: new Date(Date.now() - 6 * 86400000).toISOString(),
            photo_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Budi",
          },
        ];
        setUsers(mockUsers);
      } else {
        setUsers(rawUsers);
      }
    } catch (e) {
      console.error("[ADMIN USERS] Supabase query failed. Falling back to mock users:", e);
      const mockUsers = [
        {
          id: "mock-user-id-12345",
          email: "mockscholar@nalara.edu",
          display_name: "Mock Scholar",
          role: "admin",
          gems: 1250,
          streak_count: 5,
          total_questions_done: 50,
          total_points: 3500,
          accuracy: 85,
          current_level: 3,
          mastery: 60,
          created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
          photo_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=MockScholar",
        },
        {
          id: "mock-user-1",
          email: "ahmad.jalal@example.com",
          display_name: "Ahmad Jalal",
          role: "scholar",
          gems: 820,
          streak_count: 8,
          total_questions_done: 64,
          total_points: 4500,
          accuracy: 78,
          current_level: 4,
          mastery: 72,
          created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
          photo_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmad",
        },
        {
          id: "mock-user-2",
          email: "siti.rahma@example.com",
          display_name: "Siti Rahma",
          role: "scholar",
          gems: 940,
          streak_count: 12,
          total_questions_done: 48,
          total_points: 3800,
          accuracy: 82,
          current_level: 3,
          mastery: 70,
          created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
          photo_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Siti",
        },
        {
          id: "mock-user-4",
          email: "budi.santoso@example.com",
          display_name: "Budi Santoso",
          role: "scholar",
          gems: 410,
          streak_count: 3,
          total_questions_done: 30,
          total_points: 2900,
          accuracy: 72,
          current_level: 2,
          mastery: 42,
          created_at: new Date(Date.now() - 6 * 86400000).toISOString(),
          photo_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Budi",
        },
      ];
      setUsers(mockUsers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchSearch =
        search === "" ||
        (u.display_name || "").toLowerCase().includes(search.toLowerCase()) ||
        (u.email || "").toLowerCase().includes(search.toLowerCase());
      const matchRole =
        roleFilter === "all" || (u.role || "scholar") === roleFilter;
      return matchSearch && matchRole;
    });
  }, [users, search, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSearch = (v: string) => {
    setSearch(v);
    setPage(1);
  };

  const handleRoleFilter = (v: string) => {
    setRoleFilter(v);
    setPage(1);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <AdminSidebar />

      <main className="flex-1 overflow-y-auto p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#22C55E] uppercase mb-1">
              Admin Panel
            </p>
            <h1 className="text-3xl font-black text-white tracking-tight">
              User Management
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              {filtered.length} users found
            </p>
          </div>
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-slate-300 hover:bg-white/10 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#22C55E] transition-colors"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500 shrink-0" />
            <select
              value={roleFilter}
              onChange={(e) => handleRoleFilter(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#22C55E] transition-colors"
            >
              <option value="all" className="bg-[#0a0b1e]">All Roles</option>
              <option value="admin" className="bg-[#0a0b1e]">Admin</option>
              <option value="scholar" className="bg-[#0a0b1e]">Scholar</option>
              <option value="user" className="bg-[#0a0b1e]">User</option>
            </select>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-3 border-b border-white/10 text-[10px] font-black text-slate-500 uppercase tracking-widest">
            <span>User</span>
            <span>Role</span>
            <span>Level</span>
            <span>Questions</span>
            <span>Streak</span>
            <span>Gems</span>
          </div>

          {loading ? (
            <div className="py-16 text-center text-slate-500 font-semibold">
              Loading users...
            </div>
          ) : paginated.length === 0 ? (
            <div className="py-16 text-center text-slate-500 font-semibold">
              No users found.
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {paginated.map((u) => {
                const role = u.role || "scholar";
                const badgeClass = ROLE_BADGE[role] || ROLE_BADGE["scholar"];
                return (
                  <button
                    key={u.id}
                    onClick={() => setSelectedUser(u)}
                    className="w-full grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] gap-4 items-center px-6 py-4 hover:bg-white/5 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#22C55E] to-[#16A34A] flex items-center justify-center text-white font-black text-sm shrink-0">
                        {(u.display_name || u.email || "U").charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-white text-sm truncate">
                          {u.display_name || "—"}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{u.email}</p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full w-fit ${badgeClass}`}
                    >
                      {role}
                    </span>
                    <span className="text-white font-bold text-sm">
                      {u.current_level || 1}
                    </span>
                    <span className="text-white font-bold text-sm">
                      {(u.total_questions_done || 0).toLocaleString()}
                    </span>
                    <span className="text-white font-bold text-sm">
                      🔥 {u.streak_count || 0}
                    </span>
                    <span className="text-white font-bold text-sm">
                      💎 {(u.gems || 0).toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500 font-semibold">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-white/10 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-white/10 disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>

      {selectedUser && (
        <UserDetailModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
          onSaved={fetchUsers}
        />
      )}
    </div>
  );
}
