import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function logActivityAdmin(
  supabase: ReturnType<typeof createAdminClient>,
  actorId: string,
  type: string,
  metadata: Record<string, any>,
  targetId?: string
) {
  await supabase.from("activity_feed").insert({
    actor_id: actorId,
    activity_type: type,
    metadata,
    ...(targetId ? { target_id: targetId } : {}),
  });
}

export async function POST(req: Request) {
  try {
    const { sessionId } = await req.json();

    if (!sessionId) {
      return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
    }

    const supabase = createAdminClient();

    // 1. Fetch the duel session (service role client can read answer_key)
    const { data: session, error: fetchError } = await supabase
      .from("duel_sessions")
      .select("*")
      .eq("id", sessionId)
      .single();

    if (fetchError || !session) {
      return NextResponse.json(
        { error: `Session not found: ${fetchError?.message || "unknown error"}` },
        { status: 404 }
      );
    }

    // If session is already finished, return the session details directly (idempotent)
    if (session.status === "finished") {
      return NextResponse.json({ session, message: "Duel already scored." });
    }

    const p1Id = session.player_1_id;
    const p2Id = session.player_2_id;
    const p1Answers = session.player_1_answers || [];
    const p2Answers = session.player_2_answers || [];
    const answerKey = session.answer_key || [];
    const totalQuestions = session.questions?.length || 10;

    // Check if both players have finished (answered all, or room has timed out)
    const p1Done = p1Answers.length >= totalQuestions;
    const p2Done = p2Answers.length >= totalQuestions || !p2Id; // Player 2 is done if they don't exist (solo test) or answered

    // Timeout check:
    //   Arena    → score after 5 min if one player didn't finish
    //   Challenge → score after 24 h (async, 1-day window)
    const startedAt = session.started_at ? new Date(session.started_at).getTime() : 0;
    const now = Date.now();
    const timeoutMs =
      session.duel_type === "challenge"
        ? 24 * 60 * 60 * 1000  // 24 hours
        : 5 * 60 * 1000;       // 5 minutes
    const isTimedOut = startedAt > 0 && now - startedAt > timeoutMs;

    if (!p1Done && !p2Done && !isTimedOut) {
      return NextResponse.json({
        session,
        message: "Waiting for both players to complete answers.",
        status: "ongoing",
      });
    }

    if (p1Done && !p2Done && !isTimedOut) {
      return NextResponse.json({
        session,
        message: "Waiting for player 2 to complete.",
        status: "waiting_opponent",
      });
    }

    if (p2Done && !p1Done && !isTimedOut) {
      return NextResponse.json({
        session,
        message: "Waiting for player 1 to complete.",
        status: "waiting_opponent",
      });
    }

    // 2. Both are done (or timed out). Let's calculate the scores!
    let p1Score = 0;
    let p2Score = 0;

    for (let i = 0; i < totalQuestions; i++) {
      const correctAns = answerKey[i];
      if (p1Answers[i] === correctAns) p1Score++;
      if (p2Id && p2Answers[i] === correctAns) p2Score++;
    }

    // 3. Determine winner and calculate rewards
    let winnerId: string | null = null;
    let p1Xp = 0;
    let p1Gems = 0;
    let p2Xp = 0;
    let p2Gems = 0;

    // Accuracy bonus: up to +25 gems extra for perfect score
    const p1AccuracyBonus = Math.round((p1Score / totalQuestions) * 25);
    const p2AccuracyBonus = Math.round((p2Score / totalQuestions) * 25);

    if (!p2Id) {
      // Solo play (e.g., testing or CPU fallbacks)
      winnerId = p1Id;
      p1Xp = 150 + Math.round((p1Score / totalQuestions) * 50);
      p1Gems = 30 + p1AccuracyBonus;
    } else if (p1Score > p2Score) {
      winnerId = p1Id;
      p1Xp = 200 + Math.round((p1Score / totalQuestions) * 50); // Win + Accuracy XP bonus
      p1Gems = 50 + p1AccuracyBonus; // Winner: 50 base + up to 25 accuracy bonus

      p2Xp = 40; // Loss — still some XP for participating
      p2Gems = 10; // Loser: consolation gems
    } else if (p2Score > p1Score) {
      winnerId = p2Id;
      p2Xp = 200 + Math.round((p2Score / totalQuestions) * 50);
      p2Gems = 50 + p2AccuracyBonus;

      p1Xp = 40;
      p1Gems = 10;
    } else {
      // Draw — both get a fair reward
      winnerId = null;
      p1Xp = 100;
      p1Gems = 20 + p1AccuracyBonus;
      p2Xp = 100;
      p2Gems = 20 + p2AccuracyBonus;
    }

    // 4. Update the user profiles in DB
    const updateProfileStats = async (userId: string, addedXp: number, addedGems: number, correctCount: number) => {
      // Get current profile stats
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("total_points, gems, total_questions_done, accuracy")
        .eq("id", userId)
        .single();

      if (profileError || !profile) {
        console.warn(`[DUEL SCORING] Could not load profile for ${userId} to award rewards.`, profileError?.message);
        return;
      }

      const prevTotalQuestions = profile.total_questions_done || 0;
      const prevAccuracy = profile.accuracy || 0;
      const newTotalQuestions = prevTotalQuestions + totalQuestions;
      
      // Calculate running cumulative accuracy
      const totalCorrectPrev = Math.round((prevAccuracy / 100) * prevTotalQuestions);
      const totalCorrectNew = totalCorrectPrev + correctCount;
      const newAccuracy = newTotalQuestions > 0 ? Math.round((totalCorrectNew / newTotalQuestions) * 100) : 0;

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          total_points: (profile.total_points || 0) + addedXp,
          gems: (profile.gems || 0) + addedGems,
          total_questions_done: newTotalQuestions,
          accuracy: newAccuracy,
          updated_at: new Date().toISOString(),
        })
        .eq("id", userId);

      if (updateError) {
        console.error(`[DUEL SCORING] Failed to update profile stats for ${userId}:`, updateError.message);
      }
    };

    if (p1Id) {
      await updateProfileStats(p1Id, p1Xp, p1Gems, p1Score);
    }
    if (p2Id) {
      await updateProfileStats(p2Id, p2Xp, p2Gems, p2Score);
    }

    // 5. Update the duel session status to finished and store results
    const { data: updatedSession, error: updateSessionError } = await supabase
      .from("duel_sessions")
      .update({
        status: "finished",
        player_1_score: p1Score,
        player_2_score: p2Score,
        winner_id: winnerId,
        rewards_xp: winnerId === p1Id ? p1Xp : (winnerId === p2Id ? p2Xp : 75), // store winner rewards or draw reward
        rewards_gems: winnerId === p1Id ? p1Gems : (winnerId === p2Id ? p2Gems : 5),
        updated_at: new Date().toISOString(),
      })
      .eq("id", sessionId)
      .select()
      .single();

    if (updateSessionError) {
      console.error("[DUEL SCORING] Failed to update duel_sessions status:", updateSessionError.message);
      return NextResponse.json({ error: "Failed to finalize duel session" }, { status: 500 });
    }

    // 6. Log activity feed for both players
    const p1Name = updatedSession.player_1_profile?.displayName ?? "Scholar";
    const p2Name = updatedSession.player_2_profile?.displayName ?? "Scholar";
    const subtest = updatedSession.subtest ?? "";

    if (p1Id) {
      const p1Type = !p2Id || winnerId === p1Id ? "duel_win" : (winnerId === null ? "duel_draw" : "duel_loss");
      await logActivityAdmin(supabase, p1Id, p1Type, {
        opponent: p2Name,
        score: p1Score,
        opponent_score: p2Score,
        subtest,
        duel_id: sessionId,
      }, p2Id ?? undefined);
    }

    if (p2Id) {
      const p2Type = winnerId === p2Id ? "duel_win" : (winnerId === null ? "duel_draw" : "duel_loss");
      await logActivityAdmin(supabase, p2Id, p2Type, {
        opponent: p1Name,
        score: p2Score,
        opponent_score: p1Score,
        subtest,
        duel_id: sessionId,
      }, p1Id);
    }

    return NextResponse.json({
      session: updatedSession,
      status: "finished",
      rewards: {
        player1: { xp: p1Xp, gems: p1Gems, score: p1Score },
        player2: { xp: p2Xp, gems: p2Gems, score: p2Score },
      },
    });
  } catch (error: any) {
    console.error("[DUEL SCORING API] Exception:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
