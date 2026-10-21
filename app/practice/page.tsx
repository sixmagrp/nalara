"use client";

import { Suspense, useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { BrainCircuit, ChevronDown, SlidersHorizontal, X, LogIn, LogOut, Loader2, Trophy, Flame, BookOpenCheck, FileText } from "lucide-react";
import { CheckCircle, WarningCircle } from "iconoir-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Papa from "papaparse";
import { useAuth } from "@/components/AuthProvider";
import { playSound } from "@/lib/audio";
import StreakCombo, { MilestonePopup, MILESTONES } from "@/components/StreakCombo";
import { evaluateUnlockedBadges, BADGE_REGISTRY, type BadgeConfig } from "@/lib/badges";
import BadgeUnlockModal from "@/components/BadgeUnlockModal";
import ModalPortal from "@/components/ModalPortal";
import SessionRecapModal from "@/components/SessionRecapModal";
import { useRouter, useSearchParams } from "next/navigation";
import MathRenderer from "@/components/MathRenderer";
import Confetti, { useConfetti } from "@/components/Confetti";
import { createClient } from "@/lib/supabase/client";
import { updateDomainProficiency, DIFFICULTY_RANKS, difficultyFromProficiency, type Difficulty } from "@/lib/adaptive";

const MODULES = [
  "Penalaran Umum",
  "Pengetahuan Kuantitatif",
  "Pemahaman Umum",
  "PBM",
  "Lit. Bahasa Indonesia",
  "Lit. Bahasa Inggris",
  "Penalaran Matematika",
  "Matematika SMA"
];

const DIFFICULTIES = ["Easy", "Medium", "Hard"];

interface Question {
  topic: string;
  difficulty: string;
  question: string;
  optA: string;
  optB: string;
  optC: string;
  optD: string;
  optE: string;
  correct: string;
  exp1: string;
  exp2: string;
}

function PracticeContent() {
  const { user, metadata, loading: authLoading, updateProfile, refreshProfile } = useAuth();
  const prefs: any = metadata?.preferences || {};
  const userThinkMode = prefs.thinkMode !== false;
  const router = useRouter();
  const searchParams = useSearchParams();
  const topicParam = searchParams.get('topic');

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [isDiffModalOpen, setIsDiffModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(topicParam || "Penalaran Umum");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Medium");
  const [questionStartTime, setQuestionStartTime] = useState<number>(0);
  const [animationKey, setAnimationKey] = useState(0);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [streak, setStreak] = useState(0);
  const [failStreak, setFailStreak] = useState(0);
  const [difficultyChangeMsg, setDifficultyChangeMsg] = useState<string | null>(null);
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [milestoneStreak, setMilestoneStreak] = useState(0);
  const [pointsGain, setPointsGain] = useState<{ amount: number; gems: number; id: number } | null>(null);
  const [showLevelUpPopup, setShowLevelUpPopup] = useState(false);
  const [levelUpData, setLevelUpData] = useState({ old: 1, new: 1 });
  const [confettiTrigger, fireConfetti] = useConfetti();
  const [showStreakToast, setShowStreakToast] = useState(false);
  const [currentStreakValue, setCurrentStreakValue] = useState(0);
  const [badgeQueue, setBadgeQueue] = useState<BadgeConfig[]>([]);

  // Session recap tracking
  const [sessionCount, setSessionCount] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionAccuracyBefore, setSessionAccuracyBefore] = useState<number | null>(null);
  const [sessionDomainBefore, setSessionDomainBefore] = useState<Record<string, number>>({});
  const [showRecap, setShowRecap] = useState(false);

  useEffect(() => {
    if (!metadata?.domainProficiency) return;
    
    if (lastInitializedTopicRef.current !== selectedTopic) {
      const proficiency = metadata.domainProficiency[selectedTopic] ?? 0;
      let targetDiff: Difficulty = "Medium";
      if (proficiency >= 70) targetDiff = "Hard";
      else if (proficiency >= 35) targetDiff = "Medium";
      else targetDiff = "Easy";

      setSelectedDifficulty(targetDiff);
      lastInitializedTopicRef.current = selectedTopic;
    }
  }, [selectedTopic, metadata?.domainProficiency]);

  useEffect(() => {
    setStreak(0);
    setFailStreak(0);
  }, [selectedTopic]);

  useEffect(() => {
    if (currentQuestion) {
      setQuestionStartTime(Date.now());
    }
  }, [currentQuestion]);

  useEffect(() => {
    if (topicParam && MODULES.includes(topicParam)) {
      setSelectedTopic(topicParam);
      setAnimationKey(prev => prev + 1);
    }
  }, [topicParam]);

  const calculateLevel = (points: number) => {
    if (points < 1000) return 1;
    if (points < 3000) return 2;
    if (points < 6000) return 3;
    if (points < 10000) return 4;
    if (points < 15000) return 5;
    if (points < 22000) return 6;
    if (points < 30000) return 7;
    if (points < 40000) return 8;
    if (points < 55000) return 9;
    return 10;
  };

  const getPointsMultiplier = (level: number) => {
    // Level BENEFITS: higher level = more points & gems per soal
    // Level 1=1.0x, 5=1.25x, 10=1.5x, 15=1.75x, 20=2.0x (cap)
    return Math.min(2.0, 1 + (level - 1) * 0.05);
  };

  const getGemsMultiplier = (level: number) => {
    // Gems juga scale dengan level: L1=1x, L5=1.2x, L10=1.5x, L20=2x
    return Math.min(2.0, 1 + (level - 1) * 0.055);
  };



  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    fetch('/questions.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse<Question>(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            setAllQuestions(results.data);
          }
        });
      });
  }, []);

  const historyRef = useRef<Record<string, string[]>>({});
  const lastInitializedTopicRef = useRef<string | null>(null);

  useEffect(() => {
    if (allQuestions.length === 0) return;

    const categoryKey = `${selectedTopic}_${selectedDifficulty}`;
    const matching = allQuestions.filter(q => q.topic === selectedTopic && q.difficulty === selectedDifficulty);
    
    if (matching.length === 0) {
      setCurrentQuestion(null);
      return;
    }

    // Get list of questions already seen in this category
    const seenQuestions = historyRef.current[categoryKey] || [];

    // Filter out seen questions
    let available = matching.filter(q => !seenQuestions.includes(q.question));

    // 90% Rule: If remaining unseen questions are 10% or less of total, reset history
    const threshold = Math.max(1, Math.floor(matching.length * 0.1));
    if (available.length <= threshold || available.length === 0) {
      available = matching;
    }

    // Pick a random one from available
    const randomIndex = Math.floor(Math.random() * available.length);
    const nextQuestion = available[randomIndex];

    // Update history ref
    const currentSeen = historyRef.current[categoryKey] || [];
    if (available.length === matching.length && matching.length > 1) {
      historyRef.current[categoryKey] = [nextQuestion.question];
    } else if (!currentSeen.includes(nextQuestion.question)) {
      historyRef.current[categoryKey] = [...currentSeen, nextQuestion.question];
    }

    setCurrentQuestion(nextQuestion);
  }, [allQuestions, selectedTopic, selectedDifficulty, animationKey]);

  const handleSubmit = async (answerOverride?: string) => {
    const answer = answerOverride ?? selectedAnswer;
    if (answer) {
      setShowFeedback(true);

      if (!user || !currentQuestion) {
        console.error('[PRACTICE] Missing user or question');
        return;
      }

      // Use metadata if available, otherwise use safe defaults
      // NO WAITING - this is blocking visual effects!
      const metadataToUse = metadata || {
        gems: 0,
        streakCount: 0,
        totalQuestionsDone: 0,
        totalPoints: 0,
        accuracy: 0,
        currentLevel: 1,
        mastery: 0,
        learningPathProgress: 0,
        role: 'scholar',
        domainProficiency: {},
        inventory: { streakFreezes: 0, unlockedThemes: ["default"] },
        earnedSecretBadges: [],
        cardConfig: { themeId: "default", badgeIds: [] },
        isPublicCard: false,
        completedLessons: {},
        preferences: { thinkMode: true }
      };

      if (user && currentQuestion) {
        try {
          const isCorrect = answer === currentQuestion.correct;

          // Use metadata (real or defaults)
          const userData: any = { ...metadataToUse, ...(metadataToUse.preferences || {}) };

          // Capture session start snapshot on first question
          if (sessionCount === 0) {
            setSessionAccuracyBefore(Math.round(userData.accuracy || 0));
            setSessionDomainBefore({ ...(userData.domainProficiency || {}) });
          }
          const currentLevel = userData.currentLevel || 1;
          const multiplier = getPointsMultiplier(currentLevel);
          const gemsMultiplier = getGemsMultiplier(currentLevel);
          console.log('[PRACTICE] Using userData with level:', currentLevel, 'pts multiplier:', multiplier.toFixed(2), 'gems multiplier:', gemsMultiplier.toFixed(2));

          // Check if selected difficulty is below the user's proficiency target level
          const domainProficiency = { ...(userData.domainProficiency || {}) };
          const currentProficiency = domainProficiency[currentQuestion.topic] || 0;
          const targetDiff = difficultyFromProficiency(currentProficiency);
          const isBelowTarget = DIFFICULTY_RANKS[selectedDifficulty as Difficulty] < DIFFICULTY_RANKS[targetDiff];

          let pointsChange = 0;
          let gemsChange = 0;
          if (isCorrect) {
            playSound('correct');
            fireConfetti();
            if (selectedDifficulty === "Easy") { pointsChange = Math.round(100 * multiplier); gemsChange = Math.round(1 * gemsMultiplier); }
            else if (selectedDifficulty === "Medium") { pointsChange = Math.round(250 * multiplier); gemsChange = Math.round(2 * gemsMultiplier); }
            else if (selectedDifficulty === "Hard") { pointsChange = Math.round(500 * multiplier); gemsChange = Math.round(5 * gemsMultiplier); }

            if (isBelowTarget) {
              gemsChange = 0;
            }
          } else {
            playSound('wrong');
            if (selectedDifficulty === "Easy") pointsChange = -50;
            else if (selectedDifficulty === "Medium") pointsChange = -100;
            else if (selectedDifficulty === "Hard") pointsChange = -200;
          }

          setPointsGain({ amount: pointsChange, gems: gemsChange, id: Date.now() }); // eslint-disable-line react-hooks/purity
          setTimeout(() => setPointsGain(null), 2000);
          
          // Adaptive Difficulty Logic
          if (isCorrect) {
            const newStreak = streak + 1;
            setStreak(newStreak);
            setFailStreak(0);
            
            // Small streak notification
            if (newStreak > 1) {
              setCurrentStreakValue(newStreak);
              setShowStreakToast(true);
              setTimeout(() => setShowStreakToast(false), 3000);
            }
            
            if (MILESTONES.includes(newStreak)) {
              setMilestoneStreak(newStreak);
              setShowMilestoneModal(true);
              playSound("levelup");
              fireConfetti();
              // Bonus gem reward for milestones
              const milestoneBonus = newStreak >= 100 ? 1000 : newStreak >= 50 ? 500 : newStreak >= 30 ? 200 : newStreak >= 15 ? 100 : newStreak >= 10 ? 50 : newStreak >= 7 ? 25 : newStreak >= 5 ? 15 : 10;
              gemsChange += milestoneBonus;
            }
          } else {
            const newFailStreak = failStreak + 1;
            setFailStreak(newFailStreak);
            setStreak(0);
            
            if (newFailStreak >= 2) {
              if (selectedDifficulty === "Hard") {
                setSelectedDifficulty("Medium");
                setDifficultyChangeMsg("Adjusting... Difficulty set to Medium 🛡️");
                setFailStreak(0);
              } else if (selectedDifficulty === "Medium") {
                setSelectedDifficulty("Easy");
                setDifficultyChangeMsg("Back to basics... Difficulty set to Easy 🌱");
                setFailStreak(0);
              }
            }
          }

          const progressId = `${currentQuestion.topic}_${currentQuestion.difficulty}`.replace(/\s+/g, '_');
          const topicProgress = userData.topicProgress || {};
          const currentTopicProgress = topicProgress[progressId] || { correctAnswers: 0, totalAttempts: 0 };
          
          topicProgress[progressId] = {
            topic: currentQuestion.topic,
            difficulty: currentQuestion.difficulty,
            correctAnswers: currentTopicProgress.correctAnswers + (isCorrect ? 1 : 0),
            totalAttempts: currentTopicProgress.totalAttempts + 1,
            updatedAt: new Date().toISOString()
          };

          // Update User Profile Metrics
          const now = new Date();
            // Convert to WIB (UTC+7)
            const wibDate = new Date(now.getTime() + (7 * 60 * 60 * 1000));
            const dateKey = wibDate.toISOString().split('T')[0];
            
            const lastActivityStr = userData.lastActivityDate as string | undefined;
            const lastActivity = lastActivityStr ? new Date(lastActivityStr) : new Date(0);
            const lastActivityWib = new Date(lastActivity.getTime() + (7 * 60 * 60 * 1000));
            const lastActivityKey = lastActivityWib.toISOString().split('T')[0];
            
            const isSameDay = dateKey === lastActivityKey;
            
            // Calculate yesterday in WIB
            const yesterdayWib = new Date(wibDate.getTime() - 86400000);
            const yesterdayKey = yesterdayWib.toISOString().split('T')[0];
            const isYesterday = lastActivityKey === yesterdayKey;
            
            let newDailyQuestions = isSameDay ? (userData.dailyQuestionsDone || 0) + 1 : 1;
            let newStreak = userData.streakCount || 0;
            const lastStreakDate = userData.lastStreakDate || "";
            
            // 1. Reset streak if they missed a day (only if they haven't already reset it today)
            let consumesFreeze = false;
            if (!isSameDay && !isYesterday) {
              if (userData.inventory?.streakFreezes > 0) {
                consumesFreeze = true;
              } else {
                newStreak = 0;
              }
            }
            
            // 2. Increment streak if they hit the target today and haven't already earned it
            let earnedStreakToday = lastStreakDate === dateKey;
            if (newDailyQuestions >= 10 && !earnedStreakToday) {
              newStreak += 1;
              earnedStreakToday = true;
            }

            const totalDone = (userData.totalQuestionsDone || 0) + 1;
            const totalCorrect = (userData.totalCorrect || 0) + (isCorrect ? 1 : 0);
            const newAccuracy = (totalCorrect / totalDone) * 100;

            // Daily Accuracy Tracking & Analytics
            const dailyStats = { ...(userData.dailyStats || {}) };
            const currentDayStats = dailyStats[dateKey] || {
              correct: 0,
              total: 0,
              points: 0,
              difficulties: { Easy: 0, Medium: 0, Hard: 0 }
            };
            
            const prevDifficulties = currentDayStats.difficulties || { Easy: 0, Medium: 0, Hard: 0 };
            const chosenDiff = selectedDifficulty as Difficulty;

            dailyStats[dateKey] = {
              correct: currentDayStats.correct + (isCorrect ? 1 : 0),
              total: currentDayStats.total + 1,
              points: (currentDayStats.points || 0) + pointsChange,
              difficulties: {
                ...prevDifficulties,
                [chosenDiff]: (prevDifficulties[chosenDiff] || 0) + 1
              }
            };

            // Keep only last 30 days of stats to avoid document size bloat
            const sortedKeys = Object.keys(dailyStats).sort().reverse();
            if (sortedKeys.length > 30) {
              sortedKeys.slice(30).forEach(k => delete dailyStats[k]);
            }

            const currentPoints = userData.totalPoints || 0;
            const newPoints = Math.max(0, currentPoints + pointsChange);
            const currentGems = userData.gems || 0;
            const newGems = currentGems + gemsChange;
            const oldLevel = userData.currentLevel || 1;
            const newLevel = calculateLevel(newPoints);

            if (newLevel > currentLevel) {
              setLevelUpData({ old: currentLevel, new: newLevel });
              setShowLevelUpPopup(true);
              playSound("levelup");
              fireConfetti();
            }

            // Update domain proficiency (reusing variables from block scope)
            // Weighted proficiency updates based on difficulty
            const newProficiency = updateDomainProficiency(
              currentProficiency,
              isCorrect,
              selectedDifficulty as "Easy" | "Medium" | "Hard"
            );
            domainProficiency[currentQuestion.topic] = newProficiency;

            // Mastery is average of proficiencies
            const proficiencies = Object.values(domainProficiency) as number[];
            const newMastery = proficiencies.reduce((a, b) => a + b, 0) / (proficiencies.length || 1);

            const priorBadges = evaluateUnlockedBadges(userData);

            const futureStats: any = {
              ...userData,
              totalQuestionsDone: totalDone,
              totalCorrect: totalCorrect,
              dailyQuestionsDone: newDailyQuestions,
              streakCount: newStreak,
              lastStreakDate: earnedStreakToday ? dateKey : (consumesFreeze ? userData.lastStreakDate : lastStreakDate),
              accuracy: newAccuracy,
              totalPoints: newPoints,
              gems: newGems,
              currentLevel: newLevel,
              domainProficiency: domainProficiency,
              mastery: newMastery,
              inventory: {
                ...userData.inventory,
                streakFreezes: consumesFreeze ? (userData.inventory.streakFreezes - 1) : (userData.inventory?.streakFreezes || 0)
              }
            };

            // Process Time-based secret badges
            const currentWibHour = wibDate.getUTCHours();
            futureStats.earnedSecretBadges = [...(futureStats.earnedSecretBadges || [])];
            if (currentWibHour >= 0 && currentWibHour < 4 && !futureStats.earnedSecretBadges.includes("sec_1")) {
              futureStats.earnedSecretBadges.push("sec_1");
            } else if (currentWibHour >= 4 && currentWibHour < 7 && !futureStats.earnedSecretBadges.includes("sec_2")) {
              futureStats.earnedSecretBadges.push("sec_2");
            }

            const newBadges = evaluateUnlockedBadges(futureStats);
            const newlyEarned = newBadges.filter(b => !priorBadges.includes(b));
            
            if (newlyEarned.length > 0) {
              const configs = newlyEarned
                .map(id => BADGE_REGISTRY.find(b => b.id === id))
                .filter(Boolean) as BadgeConfig[];
              setBadgeQueue(prev => [...prev, ...configs]);
              playSound('levelup');
            }

            // Save to profile in background WITHOUT BLOCKING visual effects
            // This happens asynchronously so user sees instant feedback
            console.log('[PRACTICE] Saving profile asynchronously with:', {
              gems: futureStats.gems,
              streak: futureStats.streakCount,
              points: futureStats.totalPoints,
              level: futureStats.currentLevel
            });

            // Simpan ke database di background (tidak blocking UI)
            // updateProfile sekarang throw error jika gagal, sehingga .catch() benar-benar berjalan
            updateProfile({
              totalQuestionsDone: futureStats.totalQuestionsDone,
              dailyQuestionsDone: futureStats.dailyQuestionsDone,
              streakCount: futureStats.streakCount,
              accuracy: futureStats.accuracy,
              totalPoints: futureStats.totalPoints,
              gems: futureStats.gems,
              currentLevel: futureStats.currentLevel,
              domainProficiency: futureStats.domainProficiency,
              mastery: futureStats.mastery,
              inventory: futureStats.inventory,
              learningPathProgress: Math.min(100, (totalDone / 500) * 100),
              earnedSecretBadges: futureStats.earnedSecretBadges,
              preferences: {
                ...(metadataToUse?.preferences || {}),
                totalCorrect: futureStats.totalCorrect,
                lastStreakDate: futureStats.lastStreakDate,
                lastActivityDate: new Date().toISOString(),
                dailyStats: dailyStats,
                topicProgress: topicProgress,
              },
            }).then(() => {
              console.log('[PRACTICE] ✅ Data tersimpan ke Supabase');
            }).catch((err: Error) => {
              console.error('[PRACTICE] ❌ Gagal simpan ke database:', err.message);
            });

            // Update session counters
            const newSessionCount = sessionCount + 1;
            const newSessionCorrect = sessionCorrect + (isCorrect ? 1 : 0);
            setSessionCount(newSessionCount);
            setSessionCorrect(newSessionCorrect);

            // Show recap modal after every 10 questions
            if (newSessionCount >= 10 && newSessionCount % 10 === 0) {
              setTimeout(() => setShowRecap(true), 800); // slight delay so answer feedback shows first
            }

            // Log attempt to public.question_attempts
            const supabase = createClient();
            supabase
              .from("question_attempts")
              .insert({
                user_id: user.uid,
                question_id: `${currentQuestion.topic}_${currentQuestion.question.slice(0, 40)}`,
                topic: currentQuestion.topic,
                difficulty: selectedDifficulty,
                is_correct: isCorrect,
                time_taken_ms: Date.now() - questionStartTime, // eslint-disable-line react-hooks/purity
                mode: "practice",
              })
              .then(
                () => {
                  console.log('[ATTEMPTS] ✅ Logged attempt');
                },
                (err: any) => {
                  console.error('[ATTEMPTS] Log failed:', err?.message || err);
                }
              );
        } catch (error) {
          console.error('[PRACTICE] Error updating progress:', error);
          alert(`Failed to save progress: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    }
  };

  const handleSelect = (id: string) => {
    if (!showFeedback) {
      setSelectedAnswer(id);
      // Think Mode off: submit immediately, passing answer directly to avoid stale state
      if (!userThinkMode) {
        handleSubmit(id);
      }
    }
  };

  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setShowFeedback(false);
    setShowBreakdown(false);
    setDifficultyChangeMsg(null);
    setAnimationKey(prev => prev + 1);
  };

  const parseQuestionContent = (text: string) => {
    const teksPattern = /(?:TEKS|Teks):\s*/i;
    const qPattern = /(?:PERTANYAAN|Pertanyaan):\s*/i;

    if (teksPattern.test(text)) {
      let parts = text.split(qPattern);
      if (parts.length > 1) {
        return {
          passage: parts[0].replace(teksPattern, '').trim(),
          question: parts[1].trim()
        };
      }
      
      const questionMatch = text.match(/([\s\S]*?[.!?])\s*([^.!?]+\?)$/);
      if (questionMatch) {
        return {
          passage: questionMatch[1].replace(teksPattern, '').trim(),
          question: questionMatch[2].trim()
        };
      }

      return {
        passage: text.replace(teksPattern, '').trim(),
        question: ""
      };
    }
    return { passage: null, question: text };
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#22C55E] animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading your sanctuary...</p>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-[1240px] space-y-6 px-4 py-5 sm:space-y-8 sm:px-6 sm:py-8 md:px-10 lg:py-10">
      {/* Points Gain Animation */}
      <div className="fixed top-[40%] md:top-1/2 left-1/2 -translate-x-1/2 z-[200] pointer-events-none">
        <AnimatePresence>
          {pointsGain && (
            <motion.div
              key={pointsGain.id}
              initial={{ opacity: 0, y: 0, scale: 0.5 }}
              animate={{ opacity: 1, y: -60, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <div className={`flex flex-col sm:flex-row items-center gap-2 px-6 py-3 rounded-[2rem] shadow-2xl border-2 ${pointsGain.amount > 0 ? 'bg-green-500 border-green-400 text-white' : 'bg-red-500 border-red-400 text-white'}`}>
                <div className="flex items-center gap-2">
                  <Trophy className="w-6 h-6" />
                  <span className="text-xl sm:text-2xl font-black tracking-tighter">
                    {pointsGain.amount > 0 ? `+${pointsGain.amount}` : pointsGain.amount} PTS
                  </span>
                </div>
                {pointsGain.gems > 0 && (
                  <div className="flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full">
                    <span className="text-xl">💎</span>
                    <span className="text-lg font-bold">+{pointsGain.gems}</span>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Badge Unlock Modal — full-screen celebration */}
      {badgeQueue.length > 0 && (
        <BadgeUnlockModal
          badges={badgeQueue}
          onClose={() => setBadgeQueue(prev => prev.slice(1))}
        />
      )}

      {/* Session Recap Modal — setelah setiap 10 soal */}
      {showRecap && sessionAccuracyBefore !== null && (
        <SessionRecapModal
          sessionCorrect={sessionCorrect}
          sessionTotal={sessionCount}
          sessionAccuracyBefore={sessionAccuracyBefore}
          sessionAccuracyAfter={Math.round(metadata?.accuracy || sessionAccuracyBefore)}
          domainDeltas={Object.entries(metadata?.domainProficiency || {}).map(([name, after]) => ({
            name,
            before: sessionDomainBefore[name] || 0,
            after: Math.round(after as number),
          }))}
          onClose={() => setShowRecap(false)}
          onContinue={() => {
            setShowRecap(false);
            // Reset session counters for next session of 10
            setSessionCount(0);
            setSessionCorrect(0);
            setSessionAccuracyBefore(Math.round(metadata?.accuracy || 0));
            setSessionDomainBefore({ ...(metadata?.domainProficiency || {}) });
          }}
        />
      )}

      {/* Setup */}
      <section className="mb-8 space-y-4 sm:mb-10 sm:space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-1"
        >
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--brand-800)]">Latihan · UTBK</p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-4xl">
            Latihan Terarah
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Pilih topik dan tingkat kesulitan untuk memulai sesi latihan.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <button
            type="button"
            onClick={() => setIsTopicModalOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-20 min-w-0 items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-white p-4 text-left shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] active:scale-[0.99] motion-reduce:transform-none motion-reduce:transition-none sm:p-5"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-100)] text-[var(--brand-800)]"><BrainCircuit className="h-5 w-5" aria-hidden="true" /></span>
              <span className="flex min-w-0 flex-col">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">Topik</span>
                <span className="truncate text-base font-bold text-[var(--text-primary)] sm:text-lg">{selectedTopic}</span>
              </span>
            </span>
            <ChevronDown className="h-5 w-5 shrink-0 text-[var(--brand-800)] transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setIsDiffModalOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-20 min-w-0 items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-white p-4 text-left shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] active:scale-[0.99] motion-reduce:transform-none motion-reduce:transition-none sm:p-5"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--info-50)] text-[var(--info-700)]"><SlidersHorizontal className="h-5 w-5" aria-hidden="true" /></span>
              <span className="flex min-w-0 flex-col">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">Tingkat kesulitan</span>
                <span className="truncate text-base font-bold text-[var(--text-primary)] sm:text-lg">{selectedDifficulty}</span>
              </span>
            </span>
            <ChevronDown className="h-5 w-5 shrink-0 text-[var(--brand-800)] transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        {currentQuestion ? (
          <motion.div
            key={animationKey}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <Card className="border-[var(--border)] p-4 shadow-card sm:p-7 lg:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-8 bg-[#22C55E] rounded-full"></div>
                  <div className="h-1.5 w-4 bg-slate-200 rounded-full"></div>
                  <div className="h-1.5 w-4 bg-slate-200 rounded-full"></div>
                  {streak > 0 && (
                    <div className="ml-2 animate-in zoom-in duration-300">
                      <StreakCombo streak={streak} compact />
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => router.push('/assistant')}
                    className="text-xs font-bold text-[#0EA5E9] bg-[#E0F2FE] hover:bg-[#bae6fd] border-none rounded-xl gap-1.5 px-3 py-1.5 transition-all active:scale-95"
                  >
                    <BrainCircuit className="w-3.5 h-3.5 text-[#0EA5E9]" />
                    Ask AI
                  </Button>
                  <span className="text-xs font-bold text-[var(--text-secondary)]">
                    SOAL #{sessionCount + 1}
                  </span>
                </div>
              </div>

              {(() => {
                const { passage, question: coreQuestion } = parseQuestionContent(currentQuestion.question);
                return (
                  <>
                    {passage && (
                      <div className="mb-8 bg-slate-50/80 border border-slate-100 rounded-[2rem] p-4 sm:p-8 relative overflow-hidden group">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-8 h-8 bg-[#DCFCE7] rounded-lg flex items-center justify-center">
                            <BookOpenCheck className="w-4 h-4 text-[#22C55E]" />
                          </div>
                          <span className="text-[10px] font-black tracking-widest text-[#22C55E] uppercase">Reading Material</span>
                        </div>
                        <div className="text-slate-700 leading-relaxed text-lg font-medium">
                          <MathRenderer text={passage} />
                        </div>
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                          <FileText className="w-24 h-24 text-[#16A34A]" />
                        </div>
                      </div>
                    )}
                    <h3 className={`${passage ? 'text-xl' : 'text-2xl'} font-bold mb-10 text-slate-900 leading-snug flex gap-3`}>
                      <MathRenderer text={coreQuestion || currentQuestion.question} />
                    </h3>
                  </>
                );
              })()}

              <div className="space-y-3">
                {[
                  { id: "A", text: currentQuestion.optA },
                  { id: "B", text: currentQuestion.optB },
                  { id: "C", text: currentQuestion.optC },
                  { id: "D", text: currentQuestion.optD },
                  { id: "E", text: currentQuestion.optE },
                ].map((option) => {
                  const isSelected = selectedAnswer === option.id;
                  const isCorrect = option.id === currentQuestion.correct;

                  let stateClass =
                    "bg-slate-50 hover:bg-slate-100 border-transparent";
                  let letterClass =
                    "bg-white text-slate-500 group-hover:bg-[#22C55E] group-hover:text-white";

                  if (isSelected && !showFeedback) {
                    stateClass = "bg-[#DCFCE7] border-[#22C55E]";
                    letterClass = "bg-[#22C55E] text-white";
                  } else if (showFeedback) {
                    if (isCorrect) {
                      stateClass = "bg-emerald-50 border-emerald-500";
                      letterClass = "bg-emerald-600 text-white";
                    } else if (isSelected && !isCorrect) {
                      stateClass = "bg-amber-50 border-amber-500";
                      letterClass = "bg-amber-600 text-white";
                    } else {
                      stateClass = "bg-slate-50 opacity-50 border-transparent";
                      letterClass = "bg-white text-slate-400";
                    }
                  }

                  return (
                    <button
                      key={option.id}
                      onClick={() => handleSelect(option.id)}
                      disabled={showFeedback}
                      className={`w-full text-left p-4 sm:p-5 transition-all rounded-xl border-2 active:scale-[0.98] group min-h-[60px] touch-tap ${stateClass}`}
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm shadow-sm transition-colors shrink-0 ${letterClass}`}
                        >
                          {option.id}
                        </span>
                        <span className="text-lg font-semibold text-slate-900">
                          <MathRenderer text={option.text} />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>

            {!showFeedback && (
              <Button
                id="submit-btn"
                className={`w-full py-5 text-lg mt-8 ${!userThinkMode ? 'hidden' : ''}`}
                onClick={() => handleSubmit()}
                disabled={!selectedAnswer}
              >
                Submit Answer
              </Button>
            )}

            {showFeedback ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 space-y-6"
              >
                {difficultyChangeMsg && (
                  <div className="mb-4 p-3 bg-[#1A2E1F] text-white text-center rounded-xl font-bold text-sm animate-bounce">
                    {difficultyChangeMsg}
                  </div>
                )}

                {/* Banner Status Jawaban */}
                {(() => {
                  const isCorrect = selectedAnswer === currentQuestion?.correct;
                  return (
                    <div className={`p-5 rounded-2xl flex items-center justify-between border ${isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
                      <div className="flex items-center gap-3">
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isCorrect ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`} aria-hidden="true">
                          {isCorrect ? <CheckCircle className="h-6 w-6" /> : <WarningCircle className="h-6 w-6" />}
                        </span>
                        <div>
                          <p className="font-black text-lg leading-tight">
                            {isCorrect ? "Jawaban Benar!" : "Jawaban Kurang Tepat"}
                          </p>
                          {currentQuestion && (
                            <p className="text-xs font-bold opacity-90 mt-1">
                              Kunci Jawaban: <span className="font-black text-sm bg-white/60 px-2 py-0.5 rounded border border-current">{currentQuestion.correct}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Bar Tombol Next & Toggle Pembahasan */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button 
                    className="flex-1 py-4 text-base font-bold shadow-lg shadow-green-100" 
                    onClick={handleNextQuestion}
                  >
                    Next Question 🚀
                  </Button>
                  <Button 
                    variant="outline" 
                    className="py-4 text-base font-bold border-2 border-[#22C55E] text-[#22C55E] hover:bg-[#DCFCE7]"
                    onClick={() => setShowBreakdown(prev => !prev)}
                  >
                    {showBreakdown ? "Sembunyikan Pembahasan 📖" : "Lihat Pembahasan 📖"}
                  </Button>
                </div>

                {/* Collapsible Logical Breakdown Card */}
                <AnimatePresence initial={false}>
                  {showBreakdown && currentQuestion && (
                    <motion.div
                      key="logical-breakdown"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <Card className="p-6 bg-[#DCFCE7] border-none mt-2">
                        <h4 className="font-black text-lg text-slate-900 mb-4">
                          Logical Breakdown
                        </h4>
                        <div className="space-y-4">
                          <p className="text-slate-700 leading-relaxed font-medium">
                            1. <MathRenderer text={currentQuestion.exp1} />
                          </p>
                          <p className="text-slate-700 leading-relaxed font-medium">
                            2. <MathRenderer text={currentQuestion.exp2} />
                          </p>
                        </div>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              userThinkMode && (
                <motion.div className="bg-[#DCFCE7]/60 p-6 rounded-xl flex items-center gap-4 mt-8">
                  <BrainCircuit className="w-6 h-6 text-[#22C55E] shrink-0" />
                  <p className="text-sm font-medium text-[#16A34A]">
                    Think Mode is active. Instant reveals are disabled to help you
                    master the logic.
                  </p>
                </motion.div>
              )
            )}
          </motion.div>
        ) : (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card className="p-8 flex flex-col items-center justify-center text-center min-h-[400px]">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 animate-pulse">
                <BrainCircuit className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Loading Question...</h3>
              <p className="text-slate-500 text-sm">Or no question available for this combination.</p>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Confetti trigger={confettiTrigger} />



      {/* Streak Toast Notification */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 md:top-24 md:left-auto md:right-6 md:translate-x-0 z-[150] pointer-events-none px-4 w-full md:w-auto flex justify-center md:justify-end">
        <AnimatePresence>
          {showStreakToast && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className="w-full max-w-sm"
            >
              <div className="bg-white/90 backdrop-blur-md border border-orange-200 shadow-xl rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center shadow-lg shadow-orange-200 shrink-0">
                  <Flame className="w-6 h-6 text-white animate-pulse" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-orange-600 uppercase tracking-widest">Streak Active!</p>
                  <h4 className="text-lg font-black text-slate-900">{currentStreakValue} Correct Answers</h4>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Level Up Modal */}
      {showLevelUpPopup && (
        <ModalPortal>
        <div className="fixed inset-0 z-[120] bg-[#1A2E1F]/90 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-500">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[3rem] w-full max-w-sm overflow-hidden shadow-[0_32px_64px_rgba(0,0,0,0.3)] p-8 text-center relative"
          >
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-400 via-orange-500 to-yellow-400"></div>
            
            <div className="w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <Trophy className="w-12 h-12 text-yellow-600 animate-bounce" />
            </div>
            
            <h3 className="text-3xl font-black text-[#0D1F15] mb-2 uppercase tracking-tighter">Level Up!</h3>
            <p className="text-slate-500 font-bold mb-8">
              You&apos;ve reached <span className="text-[#22C55E] text-xl">Level {levelUpData.new}</span>
            </p>
            
            <div className="bg-slate-50 rounded-2xl p-6 mb-8 border border-slate-100">
              <p className="text-sm text-slate-600 leading-relaxed italic">
                &quot;The only way to learn mathematics is to do mathematics.&quot;
              </p>
            </div>

            <Button 
              className="w-full py-5 text-lg shadow-lg shadow-green-200"
              onClick={() => setShowLevelUpPopup(false)}
            >
              Continue Journey 🚀
            </Button>
          </motion.div>
        </div>
        </ModalPortal>
      )}

      {/* Milestone Celebration — NEW prominent popup */}
      {showMilestoneModal && (
        <MilestonePopup
          streak={milestoneStreak}
          onClose={() => setShowMilestoneModal(false)}
        />
      )}



      {/* Topic Selection Modal */}
      {isTopicModalOpen && (
        <ModalPortal>
        <div className="fixed inset-0 z-[100] bg-[#1A2E1F]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md max-h-[80vh] overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.12)] flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="text-xl font-bold text-[#0D1F15]">Select Topic</h3>
              <button onClick={() => setIsTopicModalOpen(false)} className="w-8 h-8 bg-[#DCFCE7] rounded-full flex items-center justify-center text-[#4B6B57] hover:bg-[#bbf7d0] transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-2 no-scrollbar">
              {MODULES.map(mod => (
                <button 
                  key={mod} 
                  onClick={() => { 
                    setSelectedTopic(mod); 
                    setIsTopicModalOpen(false); 
                    setSelectedAnswer(null);
                    setShowFeedback(false);
                    setAnimationKey(prev => prev + 1);
                  }} 
                  className={`w-full text-left p-4 rounded-xl transition-colors active:scale-[0.98] ${selectedTopic === mod ? 'bg-[#22C55E] text-white' : 'bg-slate-50 hover:bg-slate-100 text-[#0D1F15]'}`}
                >
                  <span className="font-bold">{mod}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        </ModalPortal>
      )}
      {/* Difficulty Selection Modal */}
      {isDiffModalOpen && (
        <ModalPortal>
        <div className="fixed inset-0 z-[100] bg-[#1A2E1F]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.12)] flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="text-xl font-bold text-[#0D1F15]">Select Difficulty</h3>
              <button onClick={() => setIsDiffModalOpen(false)} className="w-8 h-8 bg-[#DCFCE7] rounded-full flex items-center justify-center text-[#4B6B57] hover:bg-[#bbf7d0] transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-2">
              {DIFFICULTIES.map(diff => (
                <button 
                  key={diff} 
                  onClick={() => { 
                    setSelectedDifficulty(diff); 
                    setIsDiffModalOpen(false); 
                    setSelectedAnswer(null);
                    setShowFeedback(false);
                    setAnimationKey(prev => prev + 1);
                  }} 
                  className={`w-full text-left p-4 rounded-xl transition-colors active:scale-[0.98] flex justify-between items-center ${selectedDifficulty === diff ? 'bg-[#22C55E] text-white' : 'bg-slate-50 hover:bg-slate-100 text-[#0D1F15]'}`}
                >
                  <span className="font-bold">{diff}</span>
                  {selectedDifficulty === diff && <div className="w-2 h-2 rounded-full bg-white"></div>}
                </button>
              ))}
            </div>
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#22C55E] animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading practice environment...</p>
      </div>
    }>
      <PracticeContent />
    </Suspense>
  );
}
