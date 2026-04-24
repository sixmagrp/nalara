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
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role?: string;
  gems?: number;
  streakCount?: number;
  totalQuestionsDone?: number;
  totalPoints?: number;
  accuracy?: number;
  currentLevel?: number;
  mastery?: number;
  createdAt?: any;
  photoURL?: string;
}

const PAGE_SIZE = 20;

const ROLE_BADGE: Record<string, string> = {
  admin: "bg-red-500/20 text-red-400 border border-red-500/30",
  scholar: "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30",
  user: "bg-slate-500/20 text-slate-400 border border-slate-500/30",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "users"));
      const data = snap.docs.map((d) => ({
        uid: d.id,
        ...d.data(),
      })) as UserProfile[];
      // Sort by createdAt desc
      data.sort((a, b) => {
        const ta = (a.createdAt as any)?.toDate?.()?.getTime() || 0;
        const tb = (b.createdAt as any)?.toDate?.()?.getTime() || 0;
        return tb - ta;
      });
      setUsers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchSearch =
        search === "" ||
        (u.displayName || "").toLowerCase().includes(search.toLowerCase()) ||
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
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-indigo-400 uppercase mb-1">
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

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500 shrink-0" />
            <select
              value={roleFilter}
              onChange={(e) => handleRoleFilter(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="all" className="bg-[#0a0b1e]">All Roles</option>
              <option value="admin" className="bg-[#0a0b1e]">Admin</option>
              <option value="scholar" className="bg-[#0a0b1e]">Scholar</option>
              <option value="user" className="bg-[#0a0b1e]">User</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          {/* Table Header */}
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
                    key={u.uid}
                    onClick={() => setSelectedUser(u)}
                    className="w-full grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] gap-4 items-center px-6 py-4 hover:bg-white/5 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-sm shrink-0">
                        {(u.displayName || u.email || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-white text-sm truncate">
                          {u.displayName || "—"}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {u.email}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full w-fit ${badgeClass}`}
                    >
                      {role}
                    </span>
                    <span className="text-white font-bold text-sm">
                      {u.currentLevel || 1}
                    </span>
                    <span className="text-white font-bold text-sm">
                      {(u.totalQuestionsDone || 0).toLocaleString()}
                    </span>
                    <span className="text-white font-bold text-sm">
                      🔥 {u.streakCount || 0}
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

        {/* Pagination */}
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

      {/* User Detail Modal */}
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
