import Papa from "papaparse";
import { createClient } from "@/lib/supabase/client";

export interface DuelQuestion {
  topic: string;
  difficulty: string;
  question: string;
  optA: string;
  optB: string;
  optC: string;
  optD: string;
  optE: string;
}

// Module-level cache to avoid multiple CSV fetches
let cachedDuelQuestions: any[] | null = null;
let cachedPracticeQuestions: any[] | null = null;

/**
 * Fetch and parse a CSV file, caching the results.
 */
async function fetchAndParseCSV(url: string): Promise<any[]> {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch CSV: ${res.statusText}`);
    const csvText = await res.text();
    return new Promise((resolve, reject) => {
      Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => resolve(results.data),
        error: (error: any) => reject(error),
      });
    });
  } catch (error) {
    console.error(`[DUEL CSV] Error fetching/parsing ${url}:`, error);
    return [];
  }
}

/**
 * Selects 10 random questions for a subtest, stripping the correct answers
 * and returning the questions and answer key separately.
 */
export async function selectDuelQuestions(subtest: string): Promise<{
  questions: DuelQuestion[];
  answerKey: string[];
}> {
  // 1. Load questions from duel_questions.csv first
  if (!cachedDuelQuestions) {
    cachedDuelQuestions = await fetchAndParseCSV("/duel_questions.csv");
  }

  let filtered = (cachedDuelQuestions || []).filter(
    (q: any) => q.topic?.toLowerCase() === subtest.toLowerCase()
  );

  // 2. If we don't have enough questions, fallback to standard questions.csv
  if (filtered.length < 10) {
    console.warn(`[DUEL CSV] Only found ${filtered.length} questions in duel_questions.csv for ${subtest}. Pulling from main questions.csv...`);
    if (!cachedPracticeQuestions) {
      cachedPracticeQuestions = await fetchAndParseCSV("/questions.csv");
    }
    const practiceFiltered = (cachedPracticeQuestions || []).filter(
      (q: any) => q.topic?.toLowerCase() === subtest.toLowerCase()
    );
    filtered = [...filtered, ...practiceFiltered];
  }

  // 3. Shuffle questions
  const shuffled = [...filtered].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, 10);

  // 4. Split correct answers from questions to prevent client cheating
  const questions: DuelQuestion[] = [];
  const answerKey: string[] = [];

  selected.forEach((q: any) => {
    questions.push({
      topic: q.topic,
      difficulty: q.difficulty,
      question: q.question,
      optA: q.optA,
      optB: q.optB,
      optC: q.optC,
      optD: q.optD,
      optE: q.optE,
    });
    answerKey.push(q.correct || "A"); // Default fallback
  });

  return { questions, answerKey };
}

/**
 * Executes matchmaking for a user and a subtest.
 */
export async function findOrCreateDuel(
  userId: string,
  profile: any,
  subtest: string
) {
  const supabase = createClient();
  
  // 1. Get 10 random questions and their answer key
  const { questions, answerKey } = await selectDuelQuestions(subtest);

  if (questions.length === 0) {
    throw new Error(`No questions available for subtest: ${subtest}`);
  }

  // Simplify profile object for DB storage
  const simplifiedProfile = {
    uid: userId,
    displayName: profile?.display_name || profile?.displayName || "Scholar",
    photoURL: profile?.photo_url || profile?.photoURL || null,
    level: profile?.current_level || profile?.currentLevel || 1,
    points: profile?.total_points || profile?.totalPoints || 0,
  };

  // 2. Call Supabase RPC
  const { data, error } = await supabase.rpc("find_or_create_duel", {
    p_user_id: userId,
    p_profile: simplifiedProfile,
    p_subtest: subtest,
    p_questions: questions,
    p_answer_key: answerKey,
  });

  if (error) {
    console.error("[DUEL MATCHMAKING] RPC Error:", error);
    throw error;
  }

  // RPC dengan RETURNS SETOF return array, ambil elemen pertama
  const session = Array.isArray(data) ? data[0] : data;

  if (!session) {
    console.error("[DUEL MATCHMAKING] RPC returned empty data:", data);
    throw new Error("Failed to create or find duel session");
  }

  console.log("[DUEL MATCHMAKING] Session created/found:", session.id, "status:", session.status);
  return session;
}

/**
 * Subscribes to real-time changes of a duel session row.
 */
export function subscribeToDuel(
  sessionId: string,
  onUpdate: (session: any) => void
) {
  const supabase = createClient();

  const channel = supabase
    .channel(`duel_session:${sessionId}`)
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "duel_sessions",
        filter: `id=eq.${sessionId}`,
      },
      (payload) => {
        onUpdate(payload.new);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Submits player answers and updates progress.
 */
export async function submitAnswers(
  sessionId: string,
  isPlayer1: boolean,
  answers: string[],
  progress: number
) {
  const supabase = createClient();
  
  const updateData: any = {
    updated_at: new Date().toISOString(),
  };

  if (isPlayer1) {
    updateData.player_1_answers = answers;
    updateData.player_1_progress = progress;
  } else {
    updateData.player_2_answers = answers;
    updateData.player_2_progress = progress;
  }

  const { data, error } = await supabase
    .from("duel_sessions")
    .update(updateData)
    .eq("id", sessionId)
    .select()
    .single();

  if (error) {
    console.error("[DUEL SUBMIT] Error updating answers:", error);
    throw error;
  }

  return data;
}

/**
 * Soft-cancels a waiting matchmaking session so historical data is preserved
 * and the RPC matchmaker can filter out cancelled rows.
 */
export async function cancelMatchmaking(sessionId: string) {
  const supabase = createClient();

  const { error } = await supabase
    .from("duel_sessions")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("id", sessionId)
    .eq("status", "waiting"); // only cancel if still waiting — avoids touching active games

  if (error) {
    console.error("[DUEL CANCEL] Error cancelling session:", error);
    throw error;
  }

  console.log("[DUEL CANCEL] Session cancelled successfully:", sessionId);
}

/**
 * Securely scores the duel and gives rewards by calling the Next.js API.
 */
export async function scoreDuel(sessionId: string) {
  try {
    const res = await fetch("/api/score-duel", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sessionId }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP error! status: ${res.status}`);
    }

    return await res.json();
  } catch (error) {
    console.error("[DUEL SCORING] Failed to score duel:", error);
    throw error;
  }
}
