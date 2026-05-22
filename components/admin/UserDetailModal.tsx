"use client";

import { useState } from "react";
import { X, Save, Loader2, Trash2, AlertTriangle } from "lucide-react";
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

interface UserDetailModalProps {
  user: UserProfile | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function UserDetailModal({
  user,
  onClose,
  onSaved,
}: UserDetailModalProps) {
  const supabase = createClient();
  const [role, setRole] = useState(user?.role || "scholar");
  const [gems, setGems] = useState<number>(user?.gems || 0);
  const [streakCount, setStreakCount] = useState<number>(user?.streak_count || 0);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!user) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ role, gems, streak_count: streakCount })
        .eq("id", user.id);
      if (error) throw error;
      onSaved();
      onClose();
    } catch (e) {
      console.error(e);
      alert("Gagal menyimpan. Cek console.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    try {
      // NOTE: deleting from `profiles` is a soft delete here; to fully delete the
      // auth user, call an Edge Function or API route using the service_role key.
      const { error } = await supabase.from("profiles").delete().eq("id", user.id);
      if (error) throw error;
      onSaved();
      onClose();
    } catch (e) {
      console.error(e);
      alert("Gagal hapus user.");
    } finally {
      setDeleting(false);
    }
  };

  const createdDate = user.created_at
    ? new Date(user.created_at).toLocaleDateString("id-ID")
    : "—";

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-[#131b2e] border border-white/10 rounded-3xl w-full max-w-lg mx-4 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-lg">
              {(user.display_name || user.email || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-white text-sm">
                {user.display_name || "—"}
              </p>
              <p className="text-xs text-slate-400">{user.email}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 px-6 py-5">
          {[
            { label: "Total Qs", value: user.total_questions_done || 0 },
            { label: "Points", value: user.total_points || 0 },
            { label: "Accuracy", value: `${Math.round(user.accuracy || 0)}%` },
            { label: "Level", value: user.current_level || 1 },
            { label: "Mastery", value: `${Math.round(user.mastery || 0)}%` },
            { label: "Joined", value: createdDate },
          ].map((s) => (
            <div key={s.label} className="bg-white/5 rounded-xl p-3 text-center">
              <p className="text-white font-black text-lg leading-tight">{s.value}</p>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mt-0.5">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        <div className="px-6 pb-3 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm font-semibold focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="scholar" className="bg-[#131b2e]">Scholar (student)</option>
              <option value="user" className="bg-[#131b2e]">User (basic)</option>
              <option value="admin" className="bg-[#131b2e]">Admin</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                Gems 💎
              </label>
              <input
                type="number"
                value={gems}
                onChange={(e) => setGems(Number(e.target.value))}
                min={0}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm font-semibold focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                Streak 🔥
              </label>
              <input
                type="number"
                value={streakCount}
                onChange={(e) => setStreakCount(Number(e.target.value))}
                min={0}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm font-semibold focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>
        </div>

        <div className="px-6 py-5 flex items-center justify-between gap-3 border-t border-white/10 mt-3">
          <button
            onClick={handleDelete}
            disabled={deleting}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
              confirmDelete
                ? "bg-red-600 text-white shadow-lg shadow-red-900/40 animate-pulse"
                : "bg-red-500/10 text-red-400 hover:bg-red-500/20"
            }`}
          >
            {deleting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            {confirmDelete ? "Confirm Delete!" : "Delete User"}
          </button>

          {confirmDelete && (
            <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold">
              <AlertTriangle className="w-3.5 h-3.5" />
              Click again to confirm
            </div>
          )}

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-900/40 disabled:opacity-50 ml-auto"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
