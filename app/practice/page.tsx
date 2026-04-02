"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { BrainCircuit, ChevronDown, SlidersHorizontal, X, LogIn, LogOut } from "lucide-react";
import Link from "next/link";
import Papa from "papaparse";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/components/AuthProvider";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { handleFirestoreError, OperationType } from "@/lib/firestore-utils";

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
  const { user, signInWithGoogle, logout } = useAuth();
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [isDiffModalOpen, setIsDiffModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Differential Calculus");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Medium");
  
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [animationKey, setAnimationKey] = useState(0);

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

  useEffect(() => {
    if (allQuestions.length > 0) {
      const filtered = allQuestions.filter(q => q.topic === selectedTopic && q.difficulty === selectedDifficulty);
      if (filtered.length > 0) {
        setCurrentQuestion(filtered[0]);
      } else {
        setCurrentQuestion(null);
      }
      setSelectedAnswer(null);
      setShowFeedback(false);
      setAnimationKey(prev => prev + 1);
    }
  }, [selectedTopic, selectedDifficulty, allQuestions]);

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
          const progressId = `${user.uid}_${currentQuestion.topic}_${currentQuestion.difficulty}`.replace(/\s+/g, '_');
          const progressRef = doc(db, 'progress', progressId);
          
          const progressSnap = await getDoc(progressRef);
          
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
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, 'progress');
        }
      }
    }
  };

  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setShowFeedback(false);
    setAnimationKey(prev => prev + 1);
  };

  return (
    <div className="space-y-8 relative">
      {/* Auth Header */}
      <div className="flex justify-end items-center mb-4">
        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-600">Hi, {user.displayName || user.email}</span>
            <Button variant="outline" size="sm" onClick={logout} className="flex items-center gap-2">
              <LogOut className="w-4 h-4" /> Sign Out
            </Button>
          </div>
        ) : (
          <Button variant="primary" size="sm" onClick={signInWithGoogle} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700">
            <LogIn className="w-4 h-4" /> Sign In to Save Progress
          </Button>
        )}
      </div>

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
      <AnimatePresence mode="wait">
        {currentQuestion ? (
          <motion.div
            key={animationKey}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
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
                {currentQuestion.question}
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
                          {option.text}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Feedback Section */}
            {showFeedback ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8"
              >
                <Card className="p-6 bg-indigo-50 border-none">
                  <h4 className="font-bold text-lg text-slate-900 mb-2">
                    Logical Breakdown
                  </h4>
                  <div className="space-y-4 mb-6">
                    <p className="text-slate-700">
                      1. {currentQuestion.exp1}
                    </p>
                    <p className="text-slate-700">
                      2. <code className="bg-white px-2 py-1 rounded text-indigo-600 font-bold">{currentQuestion.exp2}</code>
                    </p>
                  </div>
                  <Button className="w-full" onClick={handleNextQuestion}>Next Question</Button>
                </Card>
              </motion.div>
            ) : (
              <div className="bg-indigo-50/50 p-6 rounded-xl flex items-center gap-4 mt-8">
                <BrainCircuit className="w-6 h-6 text-indigo-600 shrink-0" />
                <p className="text-sm font-medium text-indigo-800">
                  Think Mode is active. Instant reveals are disabled to help you
                  master the logic.
                </p>
              </div>
            )}

            {!showFeedback && (
              <Button
                className="w-full py-5 text-lg mt-8"
                onClick={handleSubmit}
                disabled={!selectedAnswer}
              >
                Submit Answer
              </Button>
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

      {/* Floating AI Assistant Button */}
      <Link href="/assistant">
        <button className="fixed bottom-24 md:bottom-8 right-6 bg-white shadow-2xl p-4 rounded-full border border-slate-100 flex items-center gap-3 active:scale-95 transition-transform z-40">
          <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center">
            <BrainCircuit className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold text-slate-900 mr-2">
            Ask AI Assistant
          </span>
        </button>
      </Link>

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
                  onClick={() => { setSelectedTopic(mod); setIsTopicModalOpen(false); }} 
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
                  onClick={() => { setSelectedDifficulty(diff); setIsDiffModalOpen(false); }} 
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