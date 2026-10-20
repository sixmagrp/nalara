"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { findOrCreateDuel, cancelMatchmaking, subscribeToDuel } from "@/lib/duel";
import LobbyScreen from "@/components/duel/LobbyScreen";
import WaitingScreen from "@/components/duel/WaitingScreen";
import ChallengeTab from "@/components/duel/ChallengeTab";
import FindPeopleTab from "@/components/duel/FindPeopleTab";
import StudentCardModal from "@/components/StudentCardModal";
import { Gamepad, Flash, Search, Group } from "iconoir-react";
import ActivityFeed from "@/components/dashboard/ActivityFeed";

export default function DuelHubPage() {
  const router = useRouter();
  const { user, metadata, loading: authLoading } = useAuth();

  const [isSearching, setIsSearching] = useState(false);
  const [selectedSubtest, setSelectedSubtest] = useState("");
  const [currentSession, setCurrentSession] = useState<any>(null);
  
  const [activeTab, setActiveTab] = useState<"arena" | "tantang" | "cari" | "teman">("arena");
  const [recentDuels, setRecentDuels] = useState<any[]>([]);
  const [profileModal, setProfileModal] = useState<{ userId: string; profile: any } | null>(null);
  const [stats, setStats] = useState({
    wins: 0,
    losses: 0,
    draws: 0,
    total: 0,
    streak: 0,
  });
  const [loadingHistory, setLoadingHistory] = useState(true);

  // Unsubscribe function ref
  const unsubscribeRef = React.useRef<(() => void) | null>(null);

  // Ref to track latest isSearching value in cleanup closures
  const isSearchingRef = React.useRef(isSearching);
  useEffect(() => {
    isSearchingRef.current = isSearching;
  }, [isSearching]);

  useEffect(() => {
    if (user) {
      fetchRecentDuelsAndStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Safety net: if isSearching flips to false while a session still exists, ensure DB is cleaned up
  useEffect(() => {
    if (!isSearching && currentSession?.id) {
      cancelMatchmaking(currentSession.id).catch((err) =>
        console.error("[DUEL HUB] Safety-net cancel failed:", err)
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSearching]);

  // Cancel matchmaking on unmount if still searching
  useEffect(() => {
    return () => {
      if (isSearchingRef.current) {
        handleCancelMatchmaking();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchRecentDuelsAndStats = async () => {
    if (!user) return;
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("duel_sessions")
        .select("id, player_1_id, player_2_id, player_1_profile, player_2_profile, subtest, status, questions, player_1_answers, player_2_answers, player_1_progress, player_2_progress, player_1_score, player_2_score, winner_id, rewards_xp, rewards_gems, created_at, updated_at, started_at")
        .or(`player_1_id.eq.${user.uid},player_2_id.eq.${user.uid}`)
        .eq("status", "finished")
        .order("updated_at", { ascending: false })
        .limit(10);

      if (error) throw error;

      setRecentDuels(data || []);

      let wins = 0;
      let losses = 0;
      let draws = 0;
      let streak = 0;

      data?.forEach((match) => {
        if (match.winner_id === user.uid) {
          wins++;
        } else if (!match.winner_id) {
          draws++;
        } else {
          losses++;
        }
      });

      // Calculate current win streak
      if (data && data.length > 0) {
        for (let i = 0; i < data.length; i++) {
          const match = data[i];
          if (match.winner_id === user.uid) {
            streak++;
          } else if (match.winner_id) {
            // Lost, break streak
            break;
          }
          // Draws don't count but don't break the win streak either
        }
      }

      setStats({
        wins,
        losses,
        draws,
        total: data?.length || 0,
        streak,
      });
    } catch (err) {
      console.error("[DUEL HUB] Error fetching stats:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleStartMatchmaking = async (subtest: string) => {
    if (!user) return;
    setSelectedSubtest(subtest);
    setIsSearching(true);

    try {
      // 1. Trigger matchmaking RPC
      const session = await findOrCreateDuel(user.uid, metadata, subtest);
      setCurrentSession(session);

      // 2. If already in countdown, go to room immediately
      if (session.status === "countdown") {
        router.push(`/duel/${session.id}`);
        return;
      }

      // 3. Else, wait and subscribe to changes
      const unsubscribe = subscribeToDuel(session.id, (updatedSession) => {
        console.log("[DUEL HUB] Realtime update:", updatedSession.status);
        setCurrentSession(updatedSession);
        if (updatedSession.status === "countdown") {
          // Opponent joined, unsubscribe and route
          if (unsubscribeRef.current) { unsubscribeRef.current(); unsubscribeRef.current = null; }
          router.push(`/duel/${updatedSession.id}`);
        }
      });

      unsubscribeRef.current = unsubscribe;

      // Polling fallback: cek setiap 2 detik jika realtime tidak respon
      const pollInterval = setInterval(async () => {
        try {
          const supabase = createClient();
          const { data } = await supabase
            .from("duel_sessions")
            .select("id, status")
            .eq("id", session.id)
            .single();

          if (data?.status === "countdown") {
            console.log("[DUEL HUB] Polling detected countdown, routing...");
            clearInterval(pollInterval);
            if (unsubscribeRef.current) { unsubscribeRef.current(); unsubscribeRef.current = null; }
            router.push(`/duel/${data.id}`);
          }
        } catch (err) {
          console.error("[DUEL HUB] Polling error:", err);
        }
      }, 2000);

      // Cleanup polling on unmount
      const originalUnsubscribe = unsubscribeRef.current;
      unsubscribeRef.current = () => {
        clearInterval(pollInterval);
        if (originalUnsubscribe) originalUnsubscribe();
      };
    } catch (err) {
      console.error("[DUEL HUB] Matchmaking failed:", err);
      setIsSearching(false);
      alert("Gagal memulai pencarian. Silakan coba lagi.");
    }
  };

  const handleCancelMatchmaking = async () => {
    // Guard: set false first to prevent double-call
    if (!isSearchingRef.current && !currentSession?.id) return;

    setIsSearching(false);

    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }

    if (currentSession?.id) {
      try {
        await cancelMatchmaking(currentSession.id);
      } catch (err) {
        console.error("[DUEL HUB] Failed to cancel matchmaking session:", err);
      }
    }

    setCurrentSession(null);
  };

  if (authLoading || loadingHistory) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Gamepad className="w-10 h-10 animate-pulse text-[var(--brand-700)]" strokeWidth={1.8} aria-hidden="true" />
        <p className="text-sm font-bold">Menyiapkan arena duel...</p>
      </div>
    );
  }

  if (isSearching) {
    return (
      <WaitingScreen
        subtest={selectedSubtest}
        userProfile={metadata}
        onCancel={handleCancelMatchmaking}
      />
    );
  }

  return (
    <>
      {/* Tab switcher */}
      <div className="w-full max-w-4xl mx-auto px-4 pt-6 pb-1 overflow-x-auto">
        <div role="group" aria-label="Bagian fitur Duel" className="inline-flex bg-[var(--surface-subtle)] border border-[var(--border)] rounded-2xl p-1 gap-0.5">
          <button
            onClick={() => setActiveTab("arena")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all duration-200 ${
              activeTab === "arena"
                ? "bg-white text-[var(--text-primary)] shadow-card"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Gamepad className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            Arena
          </button>
          <button
            onClick={() => setActiveTab("tantang")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all duration-200 ${
              activeTab === "tantang"
                ? "bg-white text-[var(--text-primary)] shadow-card"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Flash className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            Tantang
          </button>
          <button
            onClick={() => setActiveTab("cari")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all duration-200 ${
              activeTab === "cari"
                ? "bg-white text-[var(--text-primary)] shadow-card"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Search className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            Cari
          </button>
          <button
            onClick={() => setActiveTab("teman")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all duration-200 ${
              activeTab === "teman"
                ? "bg-white text-[var(--text-primary)] shadow-card"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Group className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            Teman
          </button>
        </div>
      </div>

      {activeTab === "arena" ? (
        <LobbyScreen
          userProfile={user}
          stats={stats}
          recentDuels={recentDuels}
          onStartMatchmaking={handleStartMatchmaking}
          onViewProfile={(userId, profile) => setProfileModal({ userId, profile })}
        />
      ) : activeTab === "teman" ? (
        <div className="w-full max-w-4xl mx-auto px-4 py-6">
          <ActivityFeed userId={user?.uid ?? ""} />
        </div>
      ) : (
        <div className="w-full max-w-4xl mx-auto px-4 py-6">
          {activeTab === "tantang" ? <ChallengeTab /> : <FindPeopleTab />}
        </div>
      )}

      <StudentCardModal
        isOpen={profileModal !== null}
        onClose={() => setProfileModal(null)}
        targetUserId={profileModal?.userId}
        targetUser={{
          uid: profileModal?.userId,
          displayName: profileModal?.profile?.displayName,
          photoURL: profileModal?.profile?.photoURL,
        }}
        targetProfile={profileModal?.profile}
      />
    </>
  );
}
