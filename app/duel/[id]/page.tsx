"use client";

import React, { useEffect, useState, use } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { subscribeToDuel, submitAnswers, scoreDuel } from "@/lib/duel";
import CountdownScreen from "@/components/duel/CountdownScreen";
import BattleScreen from "@/components/duel/BattleScreen";
import ResultScreen from "@/components/duel/ResultScreen";
import { Gamepad } from "iconoir-react";

export default function DuelRoomPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;
  const { user, metadata, loading: authLoading } = useAuth();

  const [session, setSession] = useState<any>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  // Subscribe to real-time session changes
  useEffect(() => {
    if (!user || !sessionId) return;

    const fetchSession = async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("duel_sessions")
          .select("id, player_1_id, player_2_id, player_1_profile, player_2_profile, subtest, status, duel_type, questions, player_1_answers, player_2_answers, player_1_progress, player_2_progress, player_1_score, player_2_score, winner_id, rewards_xp, rewards_gems, created_at, updated_at, started_at, expires_at")
          .eq("id", sessionId)
          .single();

        if (error) throw error;
        setSession(data);
      } catch (err) {
        console.error("[DUEL ROOM] Error loading session:", err);
        router.push("/duel");
      } finally {
        setLoadingSession(false);
      }
    };

    fetchSession();

    const unsubscribe = subscribeToDuel(sessionId, (updatedSession) => {
      setSession((prev: any) => {
        if (!prev) return updatedSession;
        return { ...prev, ...updatedSession };
      });
    });

    return () => {
      unsubscribe();
    };
  }, [user, sessionId, router]);

  // Automatically transition countdown to battle (done by player_1)
  const handleCountdownComplete = async () => {
    console.log("[DUEL ROOM] Countdown complete! Transitioning to battle...");

    if (!session || !user) {
      console.log("[DUEL ROOM] Missing session or user", { session: !!session, user: !!user });
      return;
    }

    const isPlayer1 = session.player_1_id === user.uid;
    console.log("[DUEL ROOM] isPlayer1:", isPlayer1, "sessionStatus:", session.status, "sessionId:", sessionId);

    if (isPlayer1 && session.status === "countdown") {
      try {
        console.log("[DUEL ROOM] Updating status to battle...");
        const supabase = createClient();
        const { data, error } = await supabase
          .from("duel_sessions")
          .update({
            status: "battle",
            updated_at: new Date().toISOString(),
          })
          .eq("id", sessionId);

        if (error) {
          console.error("[DUEL ROOM] UPDATE failed:", error);
        } else {
          console.log("[DUEL ROOM] UPDATE success! Data:", data);
        }
      } catch (err) {
        console.error("[DUEL ROOM] Failed to transition to battle:", err);
      }
    } else {
      console.log("[DUEL ROOM] Skipped UPDATE: not player1 or wrong status");
    }
  };

  // Automatically trigger scoring when:
  //   Arena     — both players finish
  //   Challenge — both finish OR 24h deadline has passed (at least one answered)
  useEffect(() => {
    if (!session || !user || session.status !== "battle") return;

    const totalQuestions = session.questions?.length || 10;
    const p1Done = (session.player_1_answers || []).length >= totalQuestions;
    const p2Done = (session.player_2_answers || []).length >= totalQuestions;
    const isChallenge = session.duel_type === "challenge";
    const deadlineExpired =
      isChallenge &&
      session.expires_at &&
      new Date(session.expires_at) < new Date();

    const shouldScore =
      (p1Done && p2Done) ||
      (isChallenge && deadlineExpired && (p1Done || p2Done));

    if (shouldScore) {
      const triggerScoring = async () => {
        try {
          const result = await scoreDuel(sessionId);
          if (result.session) setSession(result.session);
        } catch (err) {
          console.error("[DUEL ROOM] Scoring API trigger failed:", err);
        }
      };
      triggerScoring();
    }
  }, [session, sessionId, user]);

  const handleAnswerSubmit = async (answers: string[], progress: number) => {
    if (!session || !user) return;
    const isPlayer1 = session.player_1_id === user.uid;

    try {
      // Optimistic local state update to prevent UI latency
      setSession((prev: any) => {
        if (!prev) return null;
        return {
          ...prev,
          player_1_answers: isPlayer1 ? answers : prev.player_1_answers,
          player_1_progress: isPlayer1 ? progress : prev.player_1_progress,
          player_2_answers: !isPlayer1 ? answers : prev.player_2_answers,
          player_2_progress: !isPlayer1 ? progress : prev.player_2_progress,
        };
      });

      await submitAnswers(sessionId, isPlayer1, answers, progress);
    } catch (err) {
      console.error("[DUEL ROOM] Error submitting answers:", err);
    }
  };

  if (authLoading || loadingSession) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Gamepad className="w-10 h-10 animate-pulse text-[var(--brand-700)]" strokeWidth={1.8} aria-hidden="true" />
        <p className="text-sm font-bold">Menghubungkan ke server duel...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <p className="text-sm font-bold">Pertandingan tidak ditemukan.</p>
      </div>
    );
  }

  const isPlayer1 = user ? session.player_1_id === user.uid : false;
  const isPlayer2 = user ? session.player_2_id === user.uid : false;
  const isParticipant = isPlayer1 || isPlayer2;

  if (!isParticipant) {
    router.push("/duel");
    return null;
  }

  // ── Challenge sessions: skip countdown, go straight to battle ──────────────
  const isChallenge = session.duel_type === "challenge";

  // Render screens based on session state
  if (session.status === "countdown" && !isChallenge) {
    return (
      <CountdownScreen
        subtest={session.subtest}
        player1={session.player_1_profile}
        player2={session.player_2_profile}
        onCountdownComplete={handleCountdownComplete}
      />
    );
  }

  if (session.status === "battle" || (session.status === "countdown" && isChallenge)) {
    const myProgress = isPlayer1 ? session.player_1_progress : session.player_2_progress;
    const totalQuestions = session.questions?.length || 10;

    if (myProgress >= totalQuestions) {
      const oppName =
        (isPlayer1
          ? session.player_2_profile?.displayName
          : session.player_1_profile?.displayName) || "Lawan";

      // ── Challenge: async waiting — can close tab and come back ──────────
      if (isChallenge) {
        const deadline = session.expires_at ? new Date(session.expires_at) : null;
        const deadlineStr = deadline
          ? deadline.toLocaleString("id-ID", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })
          : null;

        return (
          <div className="flex flex-col items-center justify-center min-h-[80vh] text-center gap-6 px-6 font-sans">
            <div className="w-20 h-20 rounded-full bg-green-50 border-4 border-green-200 flex items-center justify-center">
              <span className="text-4xl">✅</span>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-800">Jawaban Tersimpan!</h2>
              <p className="text-slate-500 text-sm max-w-sm font-medium">
                {oppName} punya waktu hingga{" "}
                {deadlineStr ? (
                  <span className="font-bold text-[#22C55E]">{deadlineStr}</span>
                ) : (
                  "24 jam"
                )}{" "}
                untuk menjawab. Hasilnya otomatis muncul setelah itu.
              </p>
            </div>
            <p className="text-xs text-slate-400">Kamu boleh menutup halaman ini dan kembali nanti.</p>
          </div>
        );
      }

      // ── Arena: real-time wait ─────────────────────────────────────────────
      return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center gap-6 px-6 font-sans">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-4 border-[#22C55E]/20 flex items-center justify-center bg-[#DCFCE7] animate-pulse">
              <Gamepad className="w-10 h-10 text-[var(--brand-700)] animate-pulse" strokeWidth={1.8} aria-hidden="true" />
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-800">Selesai! 🏁</h2>
            <p className="text-slate-500 text-sm max-w-sm font-medium">
              Menunggu {oppName} menyelesaikan sisa soal mereka. Tetap di sini...
            </p>
          </div>
        </div>
      );
    }

    return (
      <BattleScreen
        session={session}
        isPlayer1={isPlayer1}
        onAnswerSubmit={handleAnswerSubmit}
        onTimeOutComplete={() => {}}
      />
    );
  }

  if (session.status === "finished") {
    const isWinner = user ? session.winner_id === user.uid : false;
    const isDraw = !session.winner_id;
    const localRewards = {
      xp: isWinner ? (session.rewards_xp || 150) : (isDraw ? 75 : 30),
      gems: isWinner ? (session.rewards_gems || 10) : (isDraw ? 5 : 0),
    };

    return (
      <ResultScreen
        session={session}
        isPlayer1={isPlayer1}
        rewards={localRewards}
        onPlayAgain={() => router.push("/duel")}
        onGoHome={() => router.push("/duel")}
      />
    );
  }

  if (session.status === "cancelled") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] text-center gap-6 px-6 font-sans">
        <h2 className="text-2xl font-black text-rose-600">Pertandingan Dibatalkan ❌</h2>
        <p className="text-slate-500 text-sm max-w-sm">
          Lawan membatalkan pencarian atau terputus dari server.
        </p>
        <button
          onClick={() => router.push("/duel")}
          className="px-6 py-3 rounded-full bg-[#22C55E] text-white font-bold hover:bg-[#16A34A] active:scale-95 transition-all shadow-lg"
        >
          Kembali ke Arena Hub
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
      <p className="text-sm font-bold">Mempersiapkan arena pertarungan...</p>
    </div>
  );
}
