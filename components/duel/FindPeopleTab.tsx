"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { Search, Gamepad, UserPlus } from "iconoir-react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { searchUsers, followUser, toNalaraId, type FollowListItem } from "@/lib/social";
import { sendChallenge } from "@/lib/challenges";
import StudentCardModal from "@/components/StudentCardModal";

type SearchResult = FollowListItem & {
  isFollowing: boolean;
  hasPendingChallenge: boolean;
};

export default function FindPeopleTab() {
  const { user } = useAuth();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(false);
  const [profileModal, setProfileModal] = useState<{ userId: string; profile: FollowListItem } | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setError(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      setError(false);
      try {
        const data = await searchUsers(query.trim());
        // Exclude self from results
        const filtered = data.filter((u) => u.id !== user?.uid);
        setResults(
          filtered.map((u) => ({ ...u, isFollowing: false, hasPendingChallenge: false }))
        );
      } catch {
        setError(true);
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query, user?.uid]);

  function handleFollow(targetId: string) {
    startTransition(async () => {
      try {
        await followUser(targetId);
        setResults((prev) =>
          prev.map((u) => (u.id === targetId ? { ...u, isFollowing: true } : u))
        );
      } catch (e) {
        console.error("[FIND] Follow failed:", e);
      }
    });
  }

  function handleChallenge(targetId: string) {
    startTransition(async () => {
      try {
        await sendChallenge(targetId);
        setResults((prev) =>
          prev.map((u) => (u.id === targetId ? { ...u, hasPendingChallenge: true } : u))
        );
      } catch (e: any) {
        if (e?.message === "ALREADY_PENDING") return;
        console.error("[FIND] Challenge failed:", e);
      }
    });
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)] pointer-events-none" strokeWidth={1.8} aria-hidden="true" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama atau ID nal-xxxxxx"
          className="w-full pl-11 pr-4 py-3 bg-white border border-[var(--border)] rounded-2xl text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-200)] focus:border-[var(--action-primary)] transition-shadow"
        />
      </div>

      {/* States */}
      {isSearching && (
        <div className="flex justify-center py-10">
          <Loader2 className="w-7 h-7 text-[var(--brand-700)] animate-spin" />
        </div>
      )}

      {!isSearching && error && (
        <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center text-red-500 text-sm font-medium">
          Gagal mencari. Coba lagi.
        </div>
      )}

      {!isSearching && !error && query.trim() === "" && (
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-8 text-center text-slate-400 text-sm font-medium">
          Ketik nama atau ID untuk mencari pemain lain.
        </div>
      )}

      {!isSearching && !error && query.trim() !== "" && results.length === 0 && (
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-8 text-center text-slate-400 text-sm font-medium">
          Tidak ada hasil untuk &ldquo;{query}&rdquo;.
        </div>
      )}

      {!isSearching && results.length > 0 && (
        <ul className="space-y-2">
          {results.map((u) => {
            const name = u.display_name || "Scholar";
            const avatar =
              u.photo_url ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}&backgroundColor=1e293b`;

            return (
              <li
                key={u.id}
                className="flex items-center gap-3 p-3 bg-white border border-[var(--border)] rounded-2xl hover:border-[var(--brand-400)] transition-colors"
              >
                <button
                  onClick={() => setProfileModal({ userId: u.id, profile: u })}
                  className="w-11 h-11 rounded-full bg-slate-900 overflow-hidden border-2 border-white shadow-sm shrink-0 focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
                >
                  <Image
                    src={avatar}
                    alt={name}
                    width={44}
                    height={44}
                    unoptimized
                    className="w-full h-full object-cover opacity-80"
                    referrerPolicy="no-referrer"
                  />
                </button>

                <button
                  onClick={() => setProfileModal({ userId: u.id, profile: u })}
                  className="flex-1 min-w-0 text-left"
                >
                  <p className="font-bold text-slate-900 text-sm truncate">{name}</p>
                  <p className="text-[11px] text-slate-400 font-medium">
                    {toNalaraId(u.id)}
                    {" · "}
                    Lv.{u.current_level} · {u.total_points.toLocaleString()} pts
                  </p>
                </button>

                {u.isFollowing ? (
                  <button
                    onClick={() => handleChallenge(u.id)}
                    disabled={isPending || u.hasPendingChallenge}
                    className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                      u.hasPendingChallenge
                        ? "bg-slate-100 text-slate-400 cursor-default"
                        : "bg-[#1A2E1F] hover:bg-[#22C55E] text-white active:scale-95"
                    } disabled:opacity-60`}
                  >
                    <Gamepad className="w-4 h-4" aria-hidden="true" />
                    {u.hasPendingChallenge ? "Menunggu..." : "Tantang"}
                  </button>
                ) : (
                  <button
                    onClick={() => handleFollow(u.id)}
                    disabled={isPending}
                    className="px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 bg-[var(--action-primary)] hover:bg-[var(--action-primary-hover)] text-white active:scale-95 transition-all shrink-0 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                  >
                    <UserPlus className="w-4 h-4" />
                    Follow
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {profileModal && (
        <StudentCardModal
          isOpen
          onClose={() => setProfileModal(null)}
          targetUserId={profileModal.userId}
          targetUser={{
            uid: profileModal.userId,
            displayName: profileModal.profile.display_name,
            photoURL: profileModal.profile.photo_url,
          }}
          targetProfile={profileModal.profile}
        />
      )}
    </div>
  );
}
