"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import MathRenderer from "@/components/MathRenderer";
import { playSound } from "@/lib/audio";
import {
  Flame, Trophy, Zap, CheckCircle2, XCircle, Loader2,
  Lock, ChevronRight, ArrowLeft, Clock
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Papa from "papaparse";

// 8 domain UTBK rotasi per hari (seeded by day-of-week)
const DAILY_DOMAINS = [
  "Penalaran Umum",
  "Pengetahuan Kuantitatif",
  "Pemahaman Umum",
  "PBM",
  "Lit. Bahasa Indonesia",
  "Lit. Bahasa Inggris",
  "Penalaran Matematika",
  "Matematika SMA",
];

const CHALLENGE_SIZE = 5;
const GEM_REWARD = 30; // ~2x vs practice Hard (5 gems * 2 = 10, but challenge is special)

function getWibDateKey(): string {
  const wib = new Date(Date.now() + 7 * 3600 * 1000);
  return wib.toISOString().split("T")[0];
}

function getTodayDomain(): string {
  const wib = new Date(Date.now() + 7 * 3600 * 1000);
  const dayOfWeek = wib.getUTCDay(); // 0=Sun…6=Sat
  return DAILY_DOMAINS[dayOfWeek % DAILY_DOMAINS.length];
}

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 4294967296;
  };
}

function getDateSeed(): number {
  const key = getWibDateKey().replace(/-/g, "");
  return parseInt(key, 10) % 99991;
}

async function fetchDailyQuestions(domain: string): Promise<any[]> {
  const res = await fetch("/questions.csv");
  const text = await res.text();
  const result = Papa.parse(text, { header: true, skipEmptyLines: true });
  const all: any[] = (result.data as any[]).filter(
    q => q.topic?.toLowerCase() === domain.toLowerCase()
  );
  if (all.length === 0) return [];
  // Deterministic shuffle using date as seed
  const rng = seededRandom(getDateSeed());
  const shuffled = [...all].sort(() => rng() - 0.5);
  return shuffled.slice(0, CHALLENGE_SIZE);
}

function getSecondsUntilMidnightWib(): number {
  const now = new Date();
  const wibNow = new Date(now.getTime() + 7 * 3600 * 1000);
  const midnight = new Date(wibNow);
  midnight.setUTCHours(17, 0, 0, 0); // 17:00 UTC = 00:00 WIB next day
  if (midnight <= wibNow) midnight.setUTCDate(midnight.getUTCDate() + 1);
  return Math.floor((midnight.getTime() - now.getTime()) / 1000);
}

function formatCountdown(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function DailyChallengePageWrapper() {
  return <DailyChallengePage />;
}

function DailyChallengePage() {
  const { user, metadata, loading: authLoading, updateProfile } = useAuth();
  const router = useRouter();

  const todayKey = getWibDateKey();
  const todayDomain = getTodayDomain();

  const savedChallenge = useMemo(() => (metadata?.preferences as any)?.dailyChallenge || {}, [metadata?.preferences]);
  const todayData = savedChallenge[todayKey] || { completed: false, score: 0 };

  const [questions, setQuestions] = useState<any[]>([]);
  const [loadingQ, setLoadingQ] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(todayData.completed);
  const [finalScore, setFinalScore] = useState(todayData.score || 0);
  const [countdown, setCountdown] = useState(getSecondsUntilMidnightWib());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push("/auth");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (todayData.completed) return; // already done, no need to load
    setLoadingQ(true);
    fetchDailyQuestions(todayDomain)
      .then(setQuestions)
      .finally(() => setLoadingQ(false));
  }, [todayDomain, todayData.completed]);

  useEffect(() => {
    const t = setInterval(() => setCountdown(c => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const currentQ = questions[currentIdx];

  const handleAnswer = useCallback(async (ans: string) => {
    if (showFeedback || selectedAnswer) return;
    setSelectedAnswer(ans);
    setShowFeedback(true);

    const isCorrect = ans === currentQ?.correct;
    if (isCorrect) {
      playSound("correct");
      setCorrectCount(prev => prev + 1);
    } else {
      playSound("wrong");
    }

    // Auto-advance
    setTimeout(async () => {
      const isLast = currentIdx === questions.length - 1;
      if (isLast) {
        // Save completion
        const score = isCorrect ? correctCount + 1 : correctCount;
        setFinalScore(score);
        setFinished(true);
        setSaving(true);
        try {
          const currentGems = metadata?.gems || 0;
          const gemBonus = score === CHALLENGE_SIZE ? GEM_REWARD : Math.round((score / CHALLENGE_SIZE) * GEM_REWARD * 0.6);
          await updateProfile({
            gems: currentGems + gemBonus,
            preferences: {
              ...(metadata?.preferences || {}),
              dailyChallenge: {
                ...savedChallenge,
                [todayKey]: { completed: true, score, gems: gemBonus, domain: todayDomain },
              },
            },
          });
        } catch (e) {
          console.error("[DAILY] Save failed:", e);
        } finally {
          setSaving(false);
        }
      } else {
        setCurrentIdx(prev => prev + 1);
        setSelectedAnswer(null);
        setShowFeedback(false);
      }
    }, 1200);
  }, [currentIdx, questions, correctCount, showFeedback, selectedAnswer, currentQ, metadata, todayKey, todayDomain, savedChallenge, updateProfile]);

  if (authLoading || !user) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 text-[#22C55E] animate-spin" /></div>;
  }

  const gemsEarned = todayData.completed
    ? todayData.gems || 0
    : finalScore === CHALLENGE_SIZE
      ? GEM_REWARD
      : Math.round((finalScore / CHALLENGE_SIZE) * GEM_REWARD * 0.6);

  // ─── Already completed today ───────────────────────────────────────────────
  if (finished) {
    return (
      <div className="min-h-screen bg-[#F7FEFB] flex items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-sm w-full"
        >
          <div className="bg-gradient-to-br from-[#1A2E1F] to-[#22C55E] rounded-[2.5rem] p-8 text-white text-center mb-4 shadow-2xl">
            <div className="text-6xl mb-4">{finalScore === CHALLENGE_SIZE ? "🏆" : finalScore >= 3 ? "💪" : "📚"}</div>
            <p className="text-green-200 text-[10px] font-black tracking-widest uppercase mb-2">Daily Challenge Selesai!</p>
            <h2 className="text-5xl font-black mb-1">{finalScore}/{CHALLENGE_SIZE}</h2>
            <p className="text-green-200 text-sm font-bold">{todayDomain}</p>
            <div className="mt-5 bg-white/20 rounded-2xl px-5 py-3 inline-flex items-center gap-2">
              <span className="text-2xl">💎</span>
              <span className="font-black text-lg">+{gemsEarned} Gems diperoleh</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 text-center mb-4">
            <div className="flex items-center justify-center gap-2 text-slate-500 text-sm font-bold mb-1">
              <Clock className="w-4 h-4" />
              Challenge berikutnya dalam
            </div>
            <div className="text-3xl font-black text-slate-800 font-mono tracking-wider">
              {formatCountdown(countdown)}
            </div>
          </div>

          <div className="flex gap-3">
            <Link href="/dashboard" className="flex-1 flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-700 font-black py-3 rounded-2xl hover:bg-slate-50 transition-colors text-sm">
              <ArrowLeft className="w-4 h-4" /> Dashboard
            </Link>
            <Link href="/practice" className="flex-1 flex items-center justify-center gap-2 bg-[#22C55E] text-white font-black py-3 rounded-2xl hover:bg-[#16A34A] transition-colors text-sm shadow-md">
              Latihan <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // ─── Loading ───────────────────────────────────────────────────────────────
  if (loadingQ) {
    return (
      <div className="min-h-screen flex items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 text-[#22C55E] animate-spin" />
        <span className="text-slate-500 font-medium">Menyiapkan soal hari ini...</span>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-slate-500 font-medium">Soal untuk domain ini belum tersedia.</p>
          <Link href="/practice" className="mt-4 inline-block text-[#22C55E] font-bold text-sm underline">Kembali ke Practice</Link>
        </div>
      </div>
    );
  }

  // ─── Active Challenge ──────────────────────────────────────────────────────
  const progressPct = ((currentIdx + 1) / CHALLENGE_SIZE) * 100;

  return (
    <div className="min-h-screen bg-[#F7FEFB] pb-24">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-4 py-4 sticky top-0 z-10">
        <div className="max-w-xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
              <span className="text-sm font-black text-slate-800">Daily Challenge</span>
              <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-black uppercase">2× Gems</span>
            </div>
            <div className="flex items-center gap-1 text-xs font-black text-slate-500">
              <span className="text-[#22C55E] font-black">{currentIdx + 1}</span>
              <span>/</span>
              <span>{CHALLENGE_SIZE}</span>
            </div>
          </div>
          {/* Progress bar */}
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.4 }}
              className="h-full bg-gradient-to-r from-[#22C55E] to-emerald-400 rounded-full"
            />
          </div>
          <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-1">
            <span>{todayDomain}</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatCountdown(countdown)}</span>
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="max-w-xl mx-auto px-4 pt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIdx}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 mb-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-[10px] font-black text-[#22C55E] bg-[#DCFCE7] px-2 py-1 rounded-full uppercase tracking-wider">
                  Soal {currentIdx + 1}
                </span>
                <span className="text-[10px] font-bold text-slate-400">{currentQ?.difficulty || "Medium"}</span>
              </div>
              <div className="text-slate-900 font-medium leading-relaxed text-sm">
                <MathRenderer text={currentQ?.question || ""} />
              </div>
            </div>

            <div className="space-y-3">
              {["A", "B", "C", "D", "E"].map(opt => {
                const val = currentQ?.[`opt${opt}`];
                if (!val) return null;
                const isSelected = selectedAnswer === opt;
                const isCorrect = currentQ?.correct === opt;
                let style = "bg-white border-slate-200 text-slate-800 hover:border-[#22C55E] hover:bg-[#F0FDF4]";
                if (showFeedback && isCorrect) style = "bg-[#DCFCE7] border-[#22C55E] text-[#15803d]";
                else if (showFeedback && isSelected && !isCorrect) style = "bg-red-50 border-red-300 text-red-700";
                else if (showFeedback) style = "bg-slate-50 border-slate-100 text-slate-400";

                return (
                  <motion.button
                    key={opt}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleAnswer(opt)}
                    disabled={showFeedback}
                    className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all font-medium text-sm ${style}`}
                  >
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${showFeedback && isCorrect ? "bg-[#22C55E] text-white" : showFeedback && isSelected && !isCorrect ? "bg-red-500 text-white" : "bg-slate-100 text-slate-600"}`}>
                      {showFeedback && isCorrect ? <CheckCircle2 className="w-4 h-4" /> : showFeedback && isSelected && !isCorrect ? <XCircle className="w-4 h-4" /> : opt}
                    </span>
                    <MathRenderer text={val} />
                  </motion.button>
                );
              })}
            </div>

            {/* Score tracker */}
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: CHALLENGE_SIZE }).map((_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full transition-all ${i < currentIdx ? "bg-[#22C55E]" : i === currentIdx ? "bg-amber-400 scale-125" : "bg-slate-200"}`}
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
