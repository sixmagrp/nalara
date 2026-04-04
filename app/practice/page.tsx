"use client";

import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { BrainCircuit, ChevronDown, SlidersHorizontal, X, LogIn, LogOut, Loader2 } from "lucide-react";
import Link from "next/link";
import Papa from "papaparse";
import { useAuth } from "@/components/AuthProvider";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { handleFirestoreError, OperationType } from "@/lib/firestore-utils";
import { useRouter } from "next/navigation";
import MathRenderer from "@/components/MathRenderer";

const MODULES = [
  "Foundational Algebra",
  "Trigonometric Functions",
  "Differential Calculus",
  "Integral Calculus",
  "Euclidean Geometry",
  "Matrix Algebra",
  "Probability Theory",
  "Descriptive Statistics",
  "Discrete Mathematics",
  "Number Theory"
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
  correct: string;
  exp1: string;
  exp2: string;
}

export default function PracticePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [isDiffModalOpen, setIsDiffModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Differential Calculus");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Medium");
  
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [animationKey, setAnimationKey] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [streak, setStreak] = useState(0);
  const [failStreak, setFailStreak] = useState(0);
  const [difficultyChangeMsg, setDifficultyChangeMsg] = useState<string | null>(null);
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [milestoneStreak, setMilestoneStreak] = useState(0);
  const [currentMeme, setCurrentMeme] = useState<string | null>(null);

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
    }
  };

  const handleSubmit = async () => {
    if (selectedAnswer) {
      setShowFeedback(true);
      
      if (user && currentQuestion) {
        try {
          const isCorrect = selectedAnswer === currentQuestion.correct;
          
          // Adaptive Difficulty Logic
          if (isCorrect) {
            const newStreak = streak + 1;
            setStreak(newStreak);
            setFailStreak(0);
            
            const milestones = [3, 7, 10, 15, 30, 50, 100];
            if (milestones.includes(newStreak)) {
              setMilestoneStreak(newStreak);
              
              // Quizizz-style Memes (You can replace these URLs with your own favorites)
              const memes = [
                "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNmlqbncxczN2dmt4ZW1zMnR5Y3lmcmxmbjZwb2p5dTM0a3Z1ankzMCZlcD12MV9naWZzX3NlYXJjaCZjdD1n/9vcbEvRWk4U0j7OT1m/giphy.gif",
                "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNmlqbncxczN2dmt4ZW1zMnR5Y3lmcmxmbjZwb2p5dTM0a3Z1ankzMCZlcD12MV9naWZzX3NlYXJjaCZjdD1n/ejttVlCSBIWIWEGOaI/giphy.gif",
                "https://media.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3cXFocGo1MTM5a3Z3dXR3dHJrMnhsb3VrbHpsaXo4YTBoNWJjcnZvdyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/55JJT4exMsJalal2pP/giphy.gif",
                "https://media.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3cXFocGo1MTM5a3Z3dXR3dHJrMnhsb3VrbHpsaXo4YTBoNWJjcnZvdyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/ETBtaRrC614FsMCCkk/giphy.gif",
                "https://media.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3cXFocGo1MTM5a3Z3dXR3dHJrMnhsb3VrbHpsaXo4YTBoNWJjcnZvdyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/T0R9PBc953RZxYavH9/giphy.gif",
                "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNjZqejQ1M25vYTI1ZHNidWIxNGIwNmQ0OW4xM2NhemRzZDZtbXhreCZlcD12MV9naWZzX3NlYXJjaCZjdD1n/cj8Ih9aeqfQpkeqdUb/giphy.gif",
                "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMmtuamZvZXdsajRyY2pkdXp2amdiN3UzYXg0cThrdTZwYWc5eWwyYiZlcD12MV9naWZzX3NlYXJjaCZjdD1n/2bj56Kx5pRx7LOj14m/giphy.gif",
                "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMmtuamZvZXdsajRyY2pkdXp2amdiN3UzYXg0cThrdTZwYWc5eWwyYiZlcD12MV9naWZzX3NlYXJjaCZjdD1n/AoUZMOzfGnb8UMINWP/giphy.gif",
                "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExeWxia254dDJyZjFxYTVyM2ExcGoyZjY4OWp4enk0Ym9kdHJyZWx3NiZlcD12MV9naWZzX3NlYXJjaCZjdD1n/IYJuAZB2DxUzdGxeGh/giphy.gif",
                "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExdGR1YThlZWZjejZ3cHg5ajIwcGRjNGEyOXU0YWZndGo5dTB3eThpOCZlcD12MV9naWZzX3NlYXJjaCZjdD1n/7Wiozceem6Vt2eMFxO/giphy.gif"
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
          const userRef = doc(db, 'users', user.uid);
          
          const [progressSnap, userSnap] = await Promise.all([
            getDoc(progressRef),
            getDoc(userRef)
          ]);
          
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
            const lastActivity = userData.lastActivityDate?.toDate() || new Date(0);
            
            const isSameDay = now.toDateString() === lastActivity.toDateString();
            const isYesterday = new Date(now.getTime() - 86400000).toDateString() === lastActivity.toDateString();
            
            let newDailyQuestions = isSameDay ? (userData.dailyQuestionsDone || 0) + 1 : 1;
            let newStreak = userData.streakCount || 0;
            
            // Streak logic: if they reach 10 questions today
            if (newDailyQuestions === 10) {
              if (isYesterday || (newStreak === 0)) {
                newStreak += 1;
              } else if (!isSameDay && !isYesterday) {
                newStreak = 1;
              }
            } else if (!isSameDay && !isYesterday && newDailyQuestions < 10) {
              // If they missed a day and haven't reached 10 today yet, streak might be at risk or reset
              // But we only reset if they finish the day without 10. 
              // For simplicity, let's say streak resets if they haven't been active.
              // Actually, most apps reset streak at the start of a new day if previous day was missed.
              if (!isYesterday && !isSameDay) {
                newStreak = 0;
              }
            }

            const totalDone = (userData.totalQuestionsDone || 0) + 1;
            const totalCorrect = (userData.totalCorrect || 0) + (isCorrect ? 1 : 0); // Need to add totalCorrect to schema if we want accurate overall accuracy
            const newAccuracy = (totalCorrect / totalDone) * 100;

            // Update domain proficiency
            const domainProficiency = userData.domainProficiency || {};
            const currentProficiency = domainProficiency[currentQuestion.topic] || 0;
            // Simple proficiency logic: +1 for correct, -0.5 for incorrect, min 0, max 100
            const newProficiency = Math.min(100, Math.max(0, currentProficiency + (isCorrect ? 2 : -1)));
            domainProficiency[currentQuestion.topic] = newProficiency;

            // Mastery is average of proficiencies
            const proficiencies = Object.values(domainProficiency) as number[];
            const newMastery = proficiencies.reduce((a, b) => a + b, 0) / (proficiencies.length || 1);

            await setDoc(userRef, {
              totalQuestionsDone: totalDone,
              totalCorrect: totalCorrect,
              dailyQuestionsDone: newDailyQuestions,
              streakCount: newStreak,
              lastActivityDate: serverTimestamp(),
              accuracy: newAccuracy,
              domainProficiency: domainProficiency,
              mastery: newMastery,
              learningPathProgress: Math.min(100, (totalDone / 500) * 100) // Example: 500 questions to finish path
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

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading your sanctuary...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 relative">
      {/* Setup */}
      <section>
        <span className="text-indigo-600 font-semibold tracking-widest text-xs uppercase mb-2 block">
          Practice Setup
        </span>
        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-8 text-slate-900">
          Think Mode
        </h2>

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
            <Card className="p-8">
              <div className="flex items-center gap-2 mb-6">
                <div className="h-1.5 w-8 bg-indigo-600 rounded-full"></div>
                <div className="h-1.5 w-4 bg-slate-200 rounded-full"></div>
                <div className="h-1.5 w-4 bg-slate-200 rounded-full"></div>
                <span className="ml-auto text-xs font-bold text-slate-500">
                  QUESTION 1/1
                </span>
              </div>

              <h3 className="text-2xl font-bold mb-10 text-slate-900 leading-snug">
                <MathRenderer text={currentQuestion.question} />
              </h3>

              <div className="space-y-3">
                {[
                  { id: "A", text: currentQuestion.optA },
                  { id: "B", text: currentQuestion.optB },
                  { id: "C", text: currentQuestion.optC },
                  { id: "D", text: currentQuestion.optD },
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
                className="w-full py-5 text-lg mt-8"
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
              <div className="bg-indigo-50/50 p-6 rounded-xl flex items-center gap-4 mt-8">
                <BrainCircuit className="w-6 h-6 text-indigo-600 shrink-0" />
                <p className="text-sm font-medium text-indigo-800">
                  Think Mode is active. Instant reveals are disabled to help you
                  master the logic.
                </p>
              </div>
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
              <div className="my-4 rounded-xl overflow-hidden border-2 border-indigo-50 shadow-md shrink-0">
                <img 
                  src={currentMeme} 
                  alt="Meme Reward" 
                  className="w-full max-h-48 object-cover"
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
