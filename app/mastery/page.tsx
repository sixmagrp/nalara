"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TriangleAlert, Plus, Flame, Award, X, Loader2, Target, BookOpen, Zap, Brain, TrendingUp, Clock, CheckCircle2, MessageSquare, Flag, Lock } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion, AnimatePresence } from "framer-motion";
import { MODULES as MODULES_DATA } from "@/lib/modules";

const LEVELS = [
  { 
    id: 1, 
    name: "Foundations", 
    icon: "🌱", 
    prerequisites: "None", 
    benefits: "Unlock basic arithmetic and logic puzzles." 
  },
  { 
    id: 2, 
    name: "Orbitals", 
    icon: "🛰️", 
    prerequisites: "Level 1 Mastery", 
    benefits: "Unlock algebra fundamentals and geometric intuition." 
  },
  { 
    id: 3, 
    name: "Singularity", 
    icon: "🕳️", 
    prerequisites: "Level 2 Mastery", 
    benefits: "Unlock advanced calculus and complex number systems." 
  },
  { 
    id: 4, 
    name: "Galactic Core", 
    icon: "⚛️", 
    prerequisites: "Level 3 Mastery", 
    benefits: "Unlock quantum mechanics and particle physics models." 
  },
  { 
    id: 5, 
    name: "Nebula Flux", 
    icon: "☁️", 
    prerequisites: "Level 4 Mastery", 
    benefits: "Unlock fluid dynamics and atmospheric modeling." 
  },
  { 
    id: 6, 
    name: "Pulsar Pulse", 
    icon: "⚡", 
    prerequisites: "Level 5 Mastery", 
    benefits: "Unlock signal processing and information theory." 
  },
  { 
    id: 7, 
    name: "Event Horizon", 
    icon: "🌌", 
    prerequisites: "Level 6 Mastery", 
    benefits: "Unlock general relativity and spacetime geometry." 
  },
  { 
    id: 8, 
    name: "Supernova", 
    icon: "💥", 
    prerequisites: "Level 7 Mastery", 
    benefits: "Unlock nuclear physics and stellar evolution." 
  },
  { 
    id: 9, 
    name: "Quasar", 
    icon: "💎", 
    prerequisites: "Level 8 Mastery", 
    benefits: "Unlock high-energy astrophysics and cosmic rays." 
  },
  { 
    id: 10, 
    name: "The Apex", 
    icon: "👑", 
    prerequisites: "Level 9 Mastery", 
    benefits: "Unlock grand unified theories and ultimate mastery." 
  },
];

const STARS = [...Array(40)].map((_, i) => ({
  id: i,
  top: `${Math.random() * 100}%`,
  left: `${Math.random() * 100}%`,
  width: `${Math.random() * 3}px`,
  height: `${Math.random() * 3}px`,
  opacity: Math.random() * 0.7 + 0.3,
  animationDelay: `${Math.random() * 3 + 2}s`
}));

const MODULES_LIST = [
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

export default function MasteryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [isFullReportOpen, setIsFullReportOpen] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      const unsubscribe = onSnapshot(userRef, (doc) => {
        if (doc.exists()) {
          setUserProfile(doc.data());
        }
      });
      return () => unsubscribe();
    }
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading your mastery data...</p>
      </div>
    );
  }

  const displayName = user.displayName || user.email?.split('@')[0] || "Scholar";
  const currentLevel = userProfile?.currentLevel || 1;
  const accuracy = Math.round(userProfile?.accuracy || 0);
  const streak = userProfile?.streakCount || 0;
  const domainProficiency = userProfile?.domainProficiency || {};
  const dailyStats = userProfile?.dailyStats || {};

  // Get last 7 days for the chart
  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    const wib = new Date(d.getTime() + (7 * 60 * 60 * 1000));
    wib.setUTCDate(wib.getUTCDate() - (6 - i));
    const key = wib.toISOString().split('T')[0];
    const stats = dailyStats[key] || { correct: 0, total: 0 };
    const acc = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayName = dayNames[wib.getUTCDay()];
    return { dayName, acc, key, total: stats.total };
  });

  const displayProficiencies = [
    { name: "Algebra", key: "Foundational Algebra" },
    { name: "Geometry", key: "Euclidean Geometry" },
    { name: "Calculus", key: "Differential Calculus" },
    { name: "Statistics", key: "Descriptive Statistics" },
  ].map(p => {
    const score = Math.round(domainProficiency[p.key] || 0);
    return {
      name: p.name,
      score: score === 100 ? "Mastered" : `${score}%`,
      val: score,
      color: score === 100 ? "bg-gradient-to-r from-indigo-600 to-purple-600" : "bg-indigo-600",
      textClass: score === 100 ? "text-indigo-600" : "text-slate-900"
    };
  });

  // Improvement Options Logic
  const improvementOptions = [];
  
  // 1. Accuracy Boost
  if (accuracy < 70 && accuracy > 0) {
    improvementOptions.push({
      title: "Accuracy Boost",
      desc: "Focus on Easy questions to build confidence and precision.",
      icon: Target,
      color: "bg-red-50 text-red-600 border-red-100",
      href: "/practice"
    });
  }

  // 2. Volume Training
  if ((userProfile?.totalQuestionsDone || 0) < 50) {
    improvementOptions.push({
      title: "Volume Training",
      desc: "Solve more problems to improve your pattern recognition.",
      icon: Zap,
      color: "bg-amber-50 text-amber-600 border-amber-100",
      href: "/practice"
    });
  }

  // 3. Weak Topics - Topic Focus (Practice)
  const weakTopics = MODULES_LIST
    .map(topic => ({ topic, proficiency: Math.round((domainProficiency[topic] as number) || 0) }))
    .sort((a, b) => a.proficiency - b.proficiency);

  weakTopics.slice(0, 2).forEach(({ topic, proficiency }) => {
    improvementOptions.push({
      title: `Practice: ${topic}`,
      desc: `Your proficiency is only ${proficiency}%. Practice now to improve.`,
      icon: Brain,
      color: "bg-purple-50 text-purple-600 border-purple-100",
      href: `/practice?topic=${encodeURIComponent(topic)}`
    });
  });

  // 4. Weak Topics - Concept Deep Dive (Video)
  const weakModules = MODULES_DATA
    .map(m => ({ ...m, proficiency: Math.round((domainProficiency[m.title] as number) || 0) }))
    .sort((a, b) => a.proficiency - b.proficiency);

  weakModules.slice(0, 2).forEach(m => {
    improvementOptions.push({
      title: `Learn: ${m.title}`,
      desc: `Watch video lessons to strengthen your theoretical foundation in this area.`,
      icon: BookOpen,
      color: "bg-blue-50 text-blue-600 border-blue-100",
      href: `/learn/${m.id}`
    });
  });

  // Default if none
  if (improvementOptions.length === 0) {
    improvementOptions.push({
      title: "Maintain Excellence",
      desc: "You're doing great! Keep up the daily streak to stay sharp.",
      icon: Award,
      color: "bg-green-50 text-green-600 border-green-100",
      href: "/practice"
    });
  }

  const totalLessonsCompleted = Object.values(userProfile?.completedLessons || {}).reduce((acc: number, curr: any) => acc + curr.length, 0);

  const fullReportModules = MODULES_LIST.map(name => {
    const progress = Math.round(domainProficiency[name] || 0);
    let status = "New";
    if (progress === 100) status = "Mastered";
    else if (progress > 0) status = "In Progress";
    
    return { name, progress, status, href: "/learn" };
  });

  return (
    <div className="space-y-10 pb-20 relative">
      {/* Hero */}
      <section>
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-indigo-600 tracking-widest uppercase">
            {displayName}&apos;s Academic Status
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
            Your Level {currentLevel}
          </h2>
          <p className="text-slate-600 text-lg leading-relaxed mt-2 max-w-md">
            {accuracy > 80 
              ? "You're showing exceptional precision. Time to tackle harder challenges!"
              : "Consistency is key. Keep practicing daily to reach the next level."}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Accuracy Trend */}
        <Card className="p-8 lg:col-span-2">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Accuracy Trend (WIB)</h3>
              <p className="text-sm text-slate-500">Daily Performance Tracking</p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-black text-indigo-600">{accuracy}%</span>
              <p className="text-xs font-bold text-indigo-400">Overall Accuracy</p>
            </div>
          </div>

          <div className="relative h-48 flex items-end justify-between gap-2">
            {last7Days.map((day, i) => (
              <div key={day.key} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="relative w-full h-full flex items-end">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${day.acc === 0 && day.total > 0 ? 4 : day.acc}%` }}
                    className={`w-full rounded-t-xl relative group transition-all cursor-pointer ${i === 6 ? "bg-indigo-600 shadow-lg" : "bg-indigo-100 hover:bg-indigo-200"}`}
                  >
                    {day.total > 0 && (
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                        {day.acc}% Acc ({day.total} Qs)
                      </div>
                    )}
                  </motion.div>
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{day.dayName}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick Stats */}
        <div className="space-y-4">
          <Card className="p-6 bg-indigo-600 text-white border-none shadow-xl shadow-indigo-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-indigo-100 uppercase tracking-wider">Lessons Done</p>
                <h4 className="text-2xl font-black">{totalLessonsCompleted}</h4>
              </div>
            </div>
          </Card>
          <Card className="p-6 bg-white border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Correct</p>
                <h4 className="text-2xl font-black text-slate-900">{userProfile?.totalCorrect || 0}</h4>
              </div>
            </div>
          </Card>
          <Card className="p-6 bg-white border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Solved</p>
                <h4 className="text-2xl font-black text-slate-900">{userProfile?.totalQuestionsDone || 0}</h4>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Improvement Options */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <h3 className="text-xl font-bold tracking-tight text-slate-900">
            Improvement Options
          </h3>
          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-600 text-[10px] font-bold rounded-full uppercase">AI Recommended</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {improvementOptions.map((opt, i) => (
            <Link 
              href={opt.href} 
              key={i} 
              className={`p-6 rounded-2xl border flex items-start gap-5 hover:shadow-lg transition-all active:scale-[0.98] ${opt.color}`}
            >
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">
                <opt.icon className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-lg mb-1">{opt.title}</h4>
                <p className="text-sm opacity-80 leading-relaxed">{opt.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Domain Proficiency */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold tracking-tight text-slate-900">
            Domain Proficiency
          </h3>
          <span onClick={() => setIsFullReportOpen(true)} className="text-xs font-bold text-indigo-600 underline underline-offset-4 cursor-pointer hover:text-indigo-800 transition-colors">
            Full Report
          </span>
        </div>
        <Card className="p-8 space-y-8 bg-slate-50 border-none">
          {displayProficiencies.map((topic) => (
            <Link href="/learn" key={topic.name} className="block space-y-3 group cursor-pointer active:scale-[0.99] transition-transform">
              <div className="flex justify-between items-center">
                <span
                  className={`text-sm font-bold group-hover:underline ${topic.textClass || "text-slate-900"}`}
                >
                  {topic.name}
                </span>
                <span
                  className={`text-sm font-mono font-bold ${topic.textClass || "text-slate-500"}`}
                >
                  {topic.score}
                </span>
              </div>
              <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${topic.color}`}
                  style={{ width: `${topic.val}%` }}
                ></div>
              </div>
            </Link>
          ))}
        </Card>
      </section>

      {/* Cosmic Voyage (Roadmap) Section */}
      <section className="pt-12 pb-20">
        <div className="text-center mb-16">
          <span className="text-indigo-600 font-bold tracking-widest text-xs uppercase mb-2 block">Your Journey</span>
          <h2 className="text-4xl font-black tracking-tight text-slate-900">Cosmic Voyage</h2>
          <p className="text-slate-500 mt-2">Progress through levels to unlock new mathematical dimensions</p>
        </div>

        <div className="relative max-w-4xl mx-auto px-4">
          {/* Immersive Space Background */}
          <div className="absolute inset-0 rounded-[3rem] bg-[#0a0b1e] overflow-hidden shadow-2xl">
            {/* Stars */}
            <div className="absolute inset-0 opacity-40">
              {STARS.map((star) => (
                <div 
                  key={star.id} 
                  className="absolute bg-white rounded-full"
                  style={{
                    width: star.width,
                    height: star.height,
                    top: star.top,
                    left: star.left,
                    opacity: star.opacity,
                    animation: `pulse ${star.animationDelay} infinite`
                  }}
                />
              ))}
            </div>
            
            {/* Nebulae & Planets */}
            <div className="absolute top-20 left-10 w-64 h-64 bg-indigo-600/20 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-40 right-10 w-80 h-80 bg-purple-600/20 rounded-full blur-[120px]"></div>
            
            {/* Floating Planet Elements */}
            <motion.div 
              animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-40 right-[15%] w-16 h-16 rounded-full bg-gradient-to-br from-indigo-400 to-purple-600 shadow-[inset_-4px_-4px_12px_rgba(0,0,0,0.5)] opacity-40"
            />
            <motion.div 
              animate={{ y: [0, 15, 0], rotate: [0, -10, 0] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-60 left-[10%] w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-600 shadow-[inset_-3px_-3px_10px_rgba(0,0,0,0.5)] opacity-30"
            />
          </div>

          <div className="relative z-10 py-20 flex flex-col items-center gap-24">
            {(() => {
              const currentLvl = userProfile?.currentLevel || 1;
              let visibleLevels = [];
              if (currentLvl < 10) {
                const start = Math.max(1, currentLvl - 1);
                const end = Math.min(10, currentLvl + 2);
                for (let l = start; l <= end; l++) visibleLevels.push(l);
              } else {
                visibleLevels = [8, 9, 10];
              }

              return visibleLevels.map((level, i) => {
                const levelObj = LEVELS.find(l => l.id === level)!;
                const isUnlocked = currentLvl >= level;
                const isCurrent = currentLvl === level;
                
                return (
                  <div key={level} className={`relative flex items-center gap-4 sm:gap-12 ${i % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}>
                    {/* Level Node */}
                    <div className="relative group/node">
                      {isCurrent && (
                        <div className="absolute inset-0 bg-indigo-400 rounded-full animate-ping opacity-20 scale-150"></div>
                      )}
                      <motion.div 
                        whileHover={{ scale: 1.1 }}
                        onClick={() => setSelectedLevel(levelObj)}
                        className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center border-4 transition-all duration-500 relative z-10 cursor-pointer ${
                          isUnlocked 
                            ? 'bg-white border-indigo-500 shadow-[0_0_40px_rgba(79,70,229,0.4)]' 
                            : 'bg-slate-900/80 border-slate-700 grayscale opacity-50'
                        }`}
                      >
                        <span className={`text-2xl sm:text-3xl ${isUnlocked ? '' : 'opacity-50'}`}>
                          {levelObj.icon}
                        </span>
                        {isCurrent && (
                          <div className="absolute -top-8 sm:-top-10 bg-white text-indigo-600 px-2 sm:px-3 py-1 rounded-full text-[8px] sm:text-[10px] font-black uppercase tracking-widest shadow-xl whitespace-nowrap">
                            You are here
                          </div>
                        )}
                        
                        {/* Flag Icon */}
                        <div className={`absolute -right-1 -bottom-1 sm:-right-2 sm:-bottom-2 w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shadow-lg border-2 ${
                          isUnlocked ? 'bg-indigo-600 border-white text-white' : 'bg-slate-800 border-slate-700 text-slate-500'
                        }`}>
                          <Flag className="w-3 h-3 sm:w-4 sm:h-4" />
                        </div>
                      </motion.div>
                      
                      {/* Connection Line */}
                      {i < visibleLevels.length - 1 && (
                        <div className={`absolute top-full left-1/2 -translate-x-1/2 w-1 h-24 -z-10 ${
                          currentLvl > level ? 'bg-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.5)]' : 'bg-slate-800'
                        }`}></div>
                      )}
                    </div>

                    {/* Level Info */}
                    <div className={`w-32 sm:w-48 ${i % 2 === 0 ? 'text-left' : 'text-right'}`}>
                      <h4 className={`text-lg sm:text-xl font-black mb-1 ${isUnlocked ? 'text-white' : 'text-slate-500'}`}>
                        {levelObj.name}
                      </h4>
                      <p className={`text-[10px] sm:text-xs font-bold uppercase tracking-widest ${isUnlocked ? 'text-indigo-300' : 'text-slate-600'}`}>
                        {isUnlocked ? (isCurrent ? "Active Station" : "Mission Complete") : "Locked Sector"}
                      </p>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      </section>

      {/* Helpful Features */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold tracking-tight text-slate-900">
          Helpful Features
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link href="/practice" className="bg-white p-6 rounded-2xl border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all group">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-indigo-600 transition-colors">
              <Brain className="w-5 h-5 text-indigo-600 group-hover:text-white" />
            </div>
            <h4 className="font-bold text-slate-900 mb-1">Review Weak Topics</h4>
            <p className="text-xs text-slate-500">AI-curated practice for your lowest proficiency areas.</p>
          </Link>
          <Link href="/assistant" className="bg-white p-6 rounded-2xl border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all group">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-purple-600 transition-colors">
              <MessageSquare className="w-5 h-5 text-purple-600 group-hover:text-white" />
            </div>
            <h4 className="font-bold text-slate-900 mb-1">AI Concept Explainer</h4>
            <p className="text-xs text-slate-500">Ask the AI to break down complex formulas into simple terms.</p>
          </Link>
          <Link href="/practice" className="bg-white p-6 rounded-2xl border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all group">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
              <Plus className="w-5 h-5 text-blue-600 group-hover:text-white" />
            </div>
            <h4 className="font-bold text-slate-900 mb-1">Similar Questions</h4>
            <p className="text-xs text-slate-500">Practice questions similar to those you recently missed.</p>
          </Link>
        </div>
      </section>

      {/* Full Report Modal */}
      {isFullReportOpen && (
        <div className="fixed inset-0 z-[100] bg-[#131b2e]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg max-h-[85vh] overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.12)] flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-8 pb-6 border-b border-slate-100 flex justify-between items-center shrink-0">
              <div>
                <h3 className="text-2xl font-black text-[#131b2e]">Full Report</h3>
                <p className="text-[#464554] text-sm mt-1">Your progress across all modules</p>
              </div>
              <button onClick={() => setIsFullReportOpen(false)} className="w-10 h-10 bg-[#f2f3ff] rounded-full flex items-center justify-center text-[#464554] hover:bg-[#e0e4ff] transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-8 overflow-y-auto space-y-4 no-scrollbar">
              {fullReportModules.map(mod => (
                <Link href={mod.href} key={mod.name} className="block bg-slate-50 p-5 rounded-2xl hover:shadow-md transition-all active:scale-[0.98] group">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-bold text-[#131b2e] group-hover:text-[#2a14b4] transition-colors">{mod.name}</span>
                    <span className="text-xs font-bold text-[#464554]">{mod.status}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-2 flex-1 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-[#2a14b4] rounded-full" style={{ width: `${mod.progress}%` }}></div>
                    </div>
                    <span className="text-xs font-bold text-[#2a14b4] w-8 text-right">{mod.progress}%</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* Level Detail Modal */}
      {selectedLevel && (
        <div className="fixed inset-0 z-[100] bg-[#0a0b1e]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 relative">
            <button 
              onClick={() => setSelectedLevel(null)} 
              className="absolute top-6 right-6 w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="p-10">
              <div className="flex items-center gap-6 mb-8">
                <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center text-5xl shadow-inner">
                  {selectedLevel.icon}
                </div>
                <div>
                  <span className="text-indigo-600 font-black text-xs uppercase tracking-widest mb-1 block">Level {selectedLevel.id}</span>
                  <h3 className="text-3xl font-black text-slate-900">{selectedLevel.name}</h3>
                </div>
              </div>
              
              <div className="space-y-6 mb-10">
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-3 mb-2">
                    <Lock className="w-4 h-4 text-slate-400" />
                    <h4 className="font-bold text-slate-900 text-sm uppercase tracking-wider">Prerequisites</h4>
                  </div>
                  <p className="text-slate-600 text-sm font-medium leading-relaxed">
                    {selectedLevel.prerequisites}
                  </p>
                </div>
                
                <div className="p-5 bg-indigo-50 rounded-2xl border border-indigo-100">
                  <div className="flex items-center gap-3 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                    <h4 className="font-bold text-indigo-900 text-sm uppercase tracking-wider">Mission Benefits</h4>
                  </div>
                  <p className="text-indigo-800 text-sm font-medium leading-relaxed">
                    {selectedLevel.benefits}
                  </p>
                </div>
              </div>
              
              <Button 
                onClick={() => setSelectedLevel(null)}
                className="w-full py-6 rounded-2xl text-lg font-black shadow-lg shadow-indigo-200"
              >
                Understood
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}