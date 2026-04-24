"use client";

import { Suspense } from "react";
import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { BrainCircuit, ChevronDown, SlidersHorizontal, X, LogIn, LogOut, Loader2, Trophy, Flame, BookOpenCheck, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Papa from "papaparse";
import { useAuth } from "@/components/AuthProvider";
import { db } from "@/lib/firebase";
import { playSound } from "@/lib/audio";
import { evaluateUnlockedBadges, BADGE_REGISTRY } from "@/lib/badges";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { handleFirestoreError, OperationType } from "@/lib/firestore-utils";
import { useRouter, useSearchParams } from "next/navigation";
import MathRenderer from "@/components/MathRenderer";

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
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const topicParam = searchParams.get('topic');

  
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [isDiffModalOpen, setIsDiffModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(topicParam || "Penalaran Umum");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Medium");

  const [animationKey, setAnimationKey] = useState(0);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);

  useEffect(() => {
    if (topicParam && MODULES.includes(topicParam)) {
      Promise.resolve().then(() => {
        setSelectedTopic(topicParam);
        setAnimationKey(prev => prev + 1);
      });
    }
  }, [topicParam]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [streak, setStreak] = useState(0);
  const [failStreak, setFailStreak] = useState(0);
  const [difficultyChangeMsg, setDifficultyChangeMsg] = useState<string | null>(null);
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [milestoneStreak, setMilestoneStreak] = useState(0);
  const [currentMeme, setCurrentMeme] = useState<string | null>(null);
  const [pointsGain, setPointsGain] = useState<{ amount: number; gems: number; id: number } | null>(null);
  const [userThinkMode, setUserThinkMode] = useState(true);
  const [showLevelUpPopup, setShowLevelUpPopup] = useState(false);
  const [newLevelReached, setNewLevelReached] = useState(1);
  const [showStreakToast, setShowStreakToast] = useState(false);
  const [currentStreakValue, setCurrentStreakValue] = useState(0);
  const [justUnlockedBadges, setJustUnlockedBadges] = useState<string[]>([]);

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
    // Diminishing returns: reduce points by ~7% per level, floor at 40% of base
    return Math.max(0.4, 1 - (level - 1) * 0.07);
  };

  useEffect(() => {
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      getDoc(userRef).then(snap => {
        if (snap.exists()) {
          setUserThinkMode(snap.data().thinkMode !== false);
        }
      });
    }
  }, [user]);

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

  useEffect(() => {
    if (allQuestions.length === 0) return;

    const categoryKey = `${selectedTopic}_${selectedDifficulty}`;
    const matching = allQuestions.filter(q => q.topic === selectedTopic && q.difficulty === selectedDifficulty);
    
    if (matching.length === 0) {
      Promise.resolve().then(() => {
        setCurrentQuestion(null);
      });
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

    // Use a microtask to avoid the synchronous setState warning in React 19
    Promise.resolve().then(() => {
      setCurrentQuestion(nextQuestion);
    });
  }, [allQuestions, selectedTopic, selectedDifficulty, animationKey]);

  const handleSelect = (id: string) => {
    if (!showFeedback) {
      setSelectedAnswer(id);
      // If Think Mode is OFF, trigger submit immediately for instant reveal
      if (!userThinkMode) {
        // We use a small timeout to ensure state is updated
        setTimeout(() => {
          const btn = document.getElementById('submit-btn');
          if (btn) btn.click();
        }, 10);
      }
    }
  };

  const handleSubmit = async () => {
    if (selectedAnswer) {
      setShowFeedback(true);
      
      if (user && currentQuestion) {
        try {
          const isCorrect = selectedAnswer === currentQuestion.correct;
          
          // Points Logic with Diminishing Returns
          const userRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userRef);
          const currentLevel = userSnap.exists() ? (userSnap.data().currentLevel || 1) : 1;
          const multiplier = getPointsMultiplier(currentLevel);

          let pointsChange = 0;
          let gemsChange = 0;
          if (isCorrect) {
            playSound('correct');
            if (selectedDifficulty === "Easy") { pointsChange = Math.round(100 * multiplier); gemsChange = 1; }
            else if (selectedDifficulty === "Medium") { pointsChange = Math.round(250 * multiplier); gemsChange = 2; }
            else if (selectedDifficulty === "Hard") { pointsChange = 500; gemsChange = 5; } // Hard stays high to motivate
          } else {
            playSound('wrong');
            if (selectedDifficulty === "Easy") pointsChange = -50;
            else if (selectedDifficulty === "Medium") pointsChange = -100;
            else if (selectedDifficulty === "Hard") pointsChange = -200;
          }

          setPointsGain({ amount: pointsChange, gems: gemsChange, id: Date.now() });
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
            
            const milestones = [3, 7, 10, 15, 30, 50, 100];
            if (milestones.includes(newStreak)) {
              setMilestoneStreak(newStreak);
              
              // Quizizz-style Memes (You can replace these URLs with your own favorites)
              const memes = [
                "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJqZ3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7abKhOpuMcmLj3S8/giphy.gif",
                "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJqZ3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/l41lI4b61g5S5j5S8/giphy.gif",
                "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJqZ3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKVUn7iM8FMEU24/giphy.gif",
                "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJqZ3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/26u49w435qnS1ySqc/giphy.gif",
                "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJqZ3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/l0HlHFRbmaZtBRhXG/giphy.gif"
              ];
              setCurrentMeme(memes[Math.floor(Math.random() * memes.length)]);
              setShowMilestoneModal(true);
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

          const progressId = `${user.uid}_${currentQuestion.topic}_${currentQuestion.difficulty}`.replace(/\s+/g, '_');
          const progressRef = doc(db, 'progress', progressId);
          
          const progressSnap = await getDoc(progressRef);
          
          // Update Topic Progress
          if (progressSnap.exists()) {
            const data = progressSnap.data();
            await setDoc(progressRef, {
              uid: user.uid,
              topic: currentQuestion.topic,
              difficulty: currentQuestion.difficulty,
              correctAnswers: data.correctAnswers + (isCorrect ? 1 : 0),
              totalAttempts: data.totalAttempts + 1,
              updatedAt: serverTimestamp()
            }, { merge: true });
          } else {
            await setDoc(progressRef, {
              uid: user.uid,
              topic: currentQuestion.topic,
              difficulty: currentQuestion.difficulty,
              correctAnswers: isCorrect ? 1 : 0,
              totalAttempts: 1,
              updatedAt: serverTimestamp()
            });
          }

          // Update User Profile Metrics
          if (userSnap.exists()) {
            const userData = userSnap.data();
            const now = new Date();
            // Convert to WIB (UTC+7)
            const wibDate = new Date(now.getTime() + (7 * 60 * 60 * 1000));
            const dateKey = wibDate.toISOString().split('T')[0];
            
            const lastActivity = userData.lastActivityDate?.toDate() || new Date(0);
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

            // Daily Accuracy Tracking
            const dailyStats = { ...(userData.dailyStats || {}) };
            const currentDayStats = dailyStats[dateKey] || { correct: 0, total: 0 };
            dailyStats[dateKey] = {
              correct: currentDayStats.correct + (isCorrect ? 1 : 0),
              total: currentDayStats.total + 1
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

            if (newLevel > oldLevel) {
              playSound('levelup');
              setNewLevelReached(newLevel);
              setShowLevelUpPopup(true);
            }

            // Update domain proficiency
            const domainProficiency = userData.domainProficiency || {};
            const currentProficiency = domainProficiency[currentQuestion.topic] || 0;
            // Simple proficiency logic: +1 for correct, -0.5 for incorrect, min 0, max 100
            const newProficiency = Math.min(100, Math.max(0, currentProficiency + (isCorrect ? 2 : -1)));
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
              setJustUnlockedBadges(prev => [...prev, ...newlyEarned]);
              playSound('levelup');
              setTimeout(() => {
                setJustUnlockedBadges(prev => prev.filter(b => !newlyEarned.includes(b)));
              }, 4000);
            }

            await setDoc(userRef, {
              totalQuestionsDone: futureStats.totalQuestionsDone,
              totalCorrect: futureStats.totalCorrect,
              dailyQuestionsDone: futureStats.dailyQuestionsDone,
              streakCount: futureStats.streakCount,
              lastStreakDate: futureStats.lastStreakDate,
              lastActivityDate: serverTimestamp(),
              accuracy: futureStats.accuracy,
              dailyStats: dailyStats,
              totalPoints: futureStats.totalPoints,
              gems: futureStats.gems,
              currentLevel: futureStats.currentLevel,
              domainProficiency: futureStats.domainProficiency,
              mastery: futureStats.mastery,
              inventory: futureStats.inventory,
              learningPathProgress: Math.min(100, (totalDone / 500) * 100),
              earnedSecretBadges: futureStats.earnedSecretBadges
            }, { merge: true });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, 'progress/user');
        }
      }
    }
  };

  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setShowFeedback(false);
    setDifficultyChangeMsg(null);
    setAnimationKey(prev => prev + 1);
  };

  const handleLevelUp = () => {
    if (selectedDifficulty === "Easy") setSelectedDifficulty("Medium");
    else if (selectedDifficulty === "Medium") setSelectedDifficulty("Hard");
    setShowMilestoneModal(false);
    setDifficultyChangeMsg("Level Up Successful! 🚀");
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
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading your sanctuary...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1240px] mx-auto px-6 py-10 md:px-10 lg:py-14 space-y-10 relative">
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

      {/* Badge Unlock Notification */}
      <div className="fixed bottom-28 left-1/2 -translate-x-1/2 md:bottom-auto md:top-20 md:left-auto md:right-6 md:-translate-x-0 z-[250] flex flex-col gap-3 pointer-events-none px-4 w-full md:w-auto items-center md:items-end">
        <AnimatePresence>
          {justUnlockedBadges.map((badgeId) => {
            const config = BADGE_REGISTRY.find(b => b.id === badgeId);
            if (!config) return null;
            return (
              <motion.div
                key={badgeId}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.9 }}
                className="bg-slate-900 border border-slate-700 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-4 w-full max-w-sm md:min-w-[280px]"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-2xl shadow-inner border border-white/20">
                  {config.icon}
                </div>
                <div>
                  <p className="text-[10px] font-black tracking-widest text-indigo-400 uppercase">New Badge Unlocked!</p>
                  <h4 className="font-bold text-sm leading-tight text-white">{config.title}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{config.tier} Tier</p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Setup */}
      <section className="mb-10 lg:mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-xs font-black tracking-[0.2em] text-indigo-600 uppercase mb-2">Practice Session</p>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-tight">
            Think Mode
          </h1>
          <p className="text-slate-500 font-medium mt-3 max-w-md leading-relaxed">
            Calibrate your focus. Choose a domain and difficulty to begin your cognitive exercise.
          </p>
        </motion.div>

        <div className="space-y-4">
          <div onClick={() => setIsTopicModalOpen(true)} className="flex items-center justify-between p-6 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors active:scale-[0.98] group">
            <div className="flex flex-col">
              <span className="text-slate-500 text-xs font-medium">TOPIC</span>
              <span className="text-slate-900 font-bold text-lg group-hover:text-indigo-600 transition-colors">{selectedTopic}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">Change Topic</span>
              <ChevronDown className="w-5 h-5 text-indigo-600 group-hover:-rotate-90 transition-transform" />
            </div>
          </div>
          <div onClick={() => setIsDiffModalOpen(true)} className="flex items-center justify-between p-6 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors active:scale-[0.98] group">
            <div className="flex flex-col">
              <span className="text-slate-500 text-xs font-medium">
                DIFFICULTY
              </span>
              <span className="text-slate-900 font-bold text-lg group-hover:text-indigo-600 transition-colors">{selectedDifficulty}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">Change Difficulty</span>
              <SlidersHorizontal className="w-5 h-5 text-indigo-600 group-hover:scale-110 transition-transform" />
            </div>
          </div>
        </div>
      </section>

      {/* Question Card */}
      {/* <AnimatePresence mode="wait"> */}
        {currentQuestion ? (
          <div
            key={animationKey}
            // initial={{ opacity: 0, x: 50 }}
            // animate={{ opacity: 1, x: 0 }}
            // exit={{ opacity: 0, x: -50 }}
            // transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <Card className="p-5 sm:p-8">
              <div className="flex items-center gap-2 mb-6">
                <div className="h-1.5 w-8 bg-indigo-600 rounded-full"></div>
                <div className="h-1.5 w-4 bg-slate-200 rounded-full"></div>
                <div className="h-1.5 w-4 bg-slate-200 rounded-full"></div>
                <span className="ml-auto text-xs font-bold text-slate-500">
                  QUESTION 1/1
                </span>
              </div>

              {(() => {
                const { passage, question: coreQuestion } = parseQuestionContent(currentQuestion.question);
                return (
                  <>
                    {passage && (
                      <div className="mb-8 bg-slate-50/80 border border-slate-100 rounded-[2rem] p-4 sm:p-8 relative overflow-hidden group">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                            <BookOpenCheck className="w-4 h-4 text-indigo-600" />
                          </div>
                          <span className="text-[10px] font-black tracking-widest text-indigo-600 uppercase">Reading Material</span>
                        </div>
                        <div className="text-slate-700 leading-relaxed text-lg font-medium">
                          <MathRenderer text={passage} />
                        </div>
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                          <FileText className="w-24 h-24 text-indigo-900" />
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
                    "bg-white text-slate-500 group-hover:bg-indigo-600 group-hover:text-white";

                  if (isSelected && !showFeedback) {
                    stateClass = "bg-indigo-50 border-indigo-600";
                    letterClass = "bg-indigo-600 text-white";
                  } else if (showFeedback) {
                    if (isCorrect) {
                      stateClass = "bg-green-50 border-green-500";
                      letterClass = "bg-green-500 text-white";
                    } else if (isSelected && !isCorrect) {
                      stateClass = "bg-red-50 border-red-500";
                      letterClass = "bg-red-500 text-white";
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
                      className={`w-full text-left p-5 transition-all rounded-xl border-2 active:scale-[0.98] group ${stateClass}`}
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
                onClick={handleSubmit}
                disabled={!selectedAnswer}
              >
                Submit Answer
              </Button>
            )}

            {showFeedback ? (
              <div 
                // initial={{ opacity: 0, y: 20 }}
                // animate={{ opacity: 1, y: 0 }}
                className="mt-8"
              >
                {difficultyChangeMsg && (
                  <div className="mb-4 p-3 bg-indigo-600 text-white text-center rounded-xl font-bold text-sm animate-bounce">
                    {difficultyChangeMsg}
                  </div>
                )}
                <Card className="p-6 bg-indigo-50 border-none">
                  <h4 className="font-bold text-lg text-slate-900 mb-2">
                    Logical Breakdown
                  </h4>
                  <div className="space-y-4 mb-6">
                    <p className="text-slate-700">
                      1. <MathRenderer text={currentQuestion.exp1} />
                    </p>
                    <p className="text-slate-700">
                      2. <MathRenderer text={currentQuestion.exp2} />
                    </p>
                  </div>
                  <Button className="w-full" onClick={handleNextQuestion}>Next Question</Button>
                </Card>
              </div>
            ) : (
              userThinkMode && (
                <div className="bg-indigo-50/50 p-6 rounded-xl flex items-center gap-4 mt-8">
                  <BrainCircuit className="w-6 h-6 text-indigo-600 shrink-0" />
                  <p className="text-sm font-medium text-indigo-800">
                    Think Mode is active. Instant reveals are disabled to help you
                    master the logic.
                  </p>
                </div>
              )
            )}
          </div>
        ) : (
          <div
            key="loading"
            // initial={{ opacity: 0 }}
            // animate={{ opacity: 1 }}
            // exit={{ opacity: 0 }}
          >
            <Card className="p-8 flex flex-col items-center justify-center text-center min-h-[400px]">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 animate-pulse">
                <BrainCircuit className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Loading Question...</h3>
              <p className="text-slate-500 text-sm">Or no question available for this combination.</p>
            </Card>
          </div>
        )}
      {/* </AnimatePresence> */}

      {/* Floating AI Assistant Button */}
      <button 
        onClick={() => router.push('/assistant')}
        className="fixed bottom-24 md:bottom-8 right-6 bg-white shadow-2xl p-4 rounded-full border border-slate-100 flex items-center gap-3 active:scale-95 transition-transform z-40"
      >
        <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center">
          <BrainCircuit className="w-4 h-4 text-white" />
        </div>
        <span className="text-sm font-bold text-slate-900 mr-2">
          Ask AI Assistant
        </span>
      </button>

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
        <div className="fixed inset-0 z-[120] bg-[#131b2e]/90 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-500">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[3rem] w-full max-w-sm overflow-hidden shadow-[0_32px_64px_rgba(0,0,0,0.3)] p-8 text-center relative"
          >
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-400 via-orange-500 to-yellow-400"></div>
            
            <div className="w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <Trophy className="w-12 h-12 text-yellow-600 animate-bounce" />
            </div>
            
            <h3 className="text-3xl font-black text-[#131b2e] mb-2 uppercase tracking-tighter">Level Up!</h3>
            <p className="text-slate-500 font-bold mb-8">
              You&apos;ve reached <span className="text-indigo-600 text-xl">Level {newLevelReached}</span>
            </p>
            
            <div className="bg-slate-50 rounded-2xl p-6 mb-8 border border-slate-100">
              <p className="text-sm text-slate-600 leading-relaxed italic">
                &quot;The only way to learn mathematics is to do mathematics.&quot;
              </p>
            </div>

            <Button 
              className="w-full py-5 text-lg shadow-lg shadow-indigo-200" 
              onClick={() => setShowLevelUpPopup(false)}
            >
              Continue Journey 🚀
            </Button>
          </motion.div>
        </div>
      )}

      {/* Milestone Appreciation Modal */}
      {showMilestoneModal && (
        <div className="fixed inset-0 z-[110] bg-[#131b2e]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-[0_32px_64px_rgba(0,0,0,0.2)] flex flex-col animate-in zoom-in-95 duration-500 text-center p-6 md:p-8 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce shrink-0">
              <BrainCircuit className="w-8 h-8 text-indigo-600" />
            </div>
            
            <h3 className="text-2xl font-black text-[#131b2e] mb-1">
              {milestoneStreak === 3 && "Nice Start! 🌟"}
              {milestoneStreak === 7 && "Unstoppable! 🔥"}
              {milestoneStreak === 10 && "Mathematical Genius! 🧠"}
              {milestoneStreak === 15 && "Legendary Streak! 🏆"}
              {milestoneStreak >= 30 && "Godlike Mastery! ⚡"}
            </h3>

            {currentMeme && (
              <div className="my-4 rounded-xl overflow-hidden border-2 border-indigo-50 shadow-md shrink-0 relative h-48">
                <Image 
                  src={currentMeme} 
                  alt="Meme Reward" 
                  fill
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
            
            <p className="text-slate-500 text-sm font-medium mb-6">
              You&apos;ve answered <span className="text-indigo-600 font-bold">{milestoneStreak} questions</span> correctly in a row!
            </p>

            {milestoneStreak === 7 && selectedDifficulty !== "Hard" ? (
              <div className="space-y-2">
                <p className="text-xs text-slate-400 mb-2 italic">Ready for a bigger challenge?</p>
                <Button className="w-full py-4 text-base" onClick={handleLevelUp}>
                  Yes, Level Up! 🚀
                </Button>
                <Button variant="outline" className="w-full py-4 text-base border-slate-200" onClick={() => setShowMilestoneModal(false)}>
                  Stay in {selectedDifficulty}
                </Button>
              </div>
            ) : (
              <Button className="w-full py-4 text-base" onClick={() => setShowMilestoneModal(false)}>
                Keep Going! ⚡
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Topic Selection Modal */}
      {isTopicModalOpen && (
        <div className="fixed inset-0 z-[100] bg-[#131b2e]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md max-h-[80vh] overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.12)] flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="text-xl font-bold text-[#131b2e]">Select Topic</h3>
              <button onClick={() => setIsTopicModalOpen(false)} className="w-8 h-8 bg-[#f2f3ff] rounded-full flex items-center justify-center text-[#464554] hover:bg-[#e0e4ff] transition-colors">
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
                  className={`w-full text-left p-4 rounded-xl transition-colors active:scale-[0.98] ${selectedTopic === mod ? 'bg-[#2a14b4] text-white' : 'bg-slate-50 hover:bg-slate-100 text-[#131b2e]'}`}
                >
                  <span className="font-bold">{mod}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* Difficulty Selection Modal */}
      {isDiffModalOpen && (
        <div className="fixed inset-0 z-[100] bg-[#131b2e]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.12)] flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="text-xl font-bold text-[#131b2e]">Select Difficulty</h3>
              <button onClick={() => setIsDiffModalOpen(false)} className="w-8 h-8 bg-[#f2f3ff] rounded-full flex items-center justify-center text-[#464554] hover:bg-[#e0e4ff] transition-colors">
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
                  className={`w-full text-left p-4 rounded-xl transition-colors active:scale-[0.98] flex justify-between items-center ${selectedDifficulty === diff ? 'bg-[#2a14b4] text-white' : 'bg-slate-50 hover:bg-slate-100 text-[#131b2e]'}`}
                >
                  <span className="font-bold">{diff}</span>
                  {selectedDifficulty === diff && <div className="w-2 h-2 rounded-full bg-white"></div>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading practice environment...</p>
      </div>
    }>
      <PracticeContent />
    </Suspense>
  );
}
