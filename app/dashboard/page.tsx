"use client";

import { useState, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import {
  BookOpen,
  Flame,
  Target,
  PlayCircle,
  BrainCircuit,
  MessageSquare,
  ChevronRight,
  Calculator,
  Sigma,
  X,
  GraduationCap,
  Trophy,
  Star,
  Zap,
  TrendingUp,
  GitMerge,
  Flag,
  CheckCircle2,
  Lock
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestore-utils";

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

const STARS = Array.from({ length: 40 }).map((_, i) => ({
  id: i,
  width: (Math.floor(Math.random() * 2) + 1) + 'px',
  height: (Math.floor(Math.random() * 2) + 1) + 'px',
  top: Math.floor(Math.random() * 100) + '%',
  left: Math.floor(Math.random() * 100) + '%',
  opacity: (Math.random() * 0.7 + 0.3).toFixed(2),
  animationDelay: (Math.random() * 5).toFixed(2) + 's'
}));

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [selectedWeakTopic, setSelectedWeakTopic] = useState<{title: string, mastery: string, desc: string} | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [weakTopics, setWeakTopics] = useState<any[]>([]);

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
          const data = doc.data();
          setUserProfile(data);
          
          // Calculate weak topics from domainProficiency
          const proficiencies = data.domainProficiency || {};
          const weak = Object.entries(proficiencies)
            .filter(([_, val]) => (val as number) < 60 && (val as number) > 0)
            .sort(([_, a], [__, b]) => (a as number) - (b as number))
            .slice(0, 3)
            .map(([topic, val]) => ({
              topic,
              proficiency: Math.round(val as number),
              icon: BrainCircuit
            }));
          setWeakTopics(weak);
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
      });
      return () => unsubscribe();
    }
  }, [user]);

  if (authLoading || !user) {
    return null; // or a loading spinner
  }

  const displayName = user.displayName || user.email?.split('@')[0] || "Scholar";
  
  const totalQuestions = userProfile?.totalQuestionsDone || 0;
  const accuracy = Math.round(userProfile?.accuracy || 0);
  const streak = userProfile?.streakCount || 0;
  const points = userProfile?.totalPoints || 0;
  const level = userProfile?.currentLevel || 1;
  const dailyDone = userProfile?.dailyQuestionsDone || 0;
  const dailyTarget = 10;

  return (
    <div className="space-y-8 relative pb-10">
      <section>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-1">
          Welcome back, {displayName}
        </h1>
        <p className="text-slate-500 font-medium">
          Ready for today&apos;s mathematical deep dive?
        </p>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Progress & Weak Topics */}
        <div className="lg:col-span-2 space-y-8">
          {/* Progress Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-6 bg-white border-slate-100 flex flex-col items-center text-center group hover:border-indigo-200 transition-colors">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Trophy className="w-6 h-6 text-indigo-600" />
              </div>
              <span className="text-3xl font-black text-slate-900">{userProfile?.totalPoints || 0}</span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Total Points</span>
            </Card>
            <Card className="p-6 bg-white border-slate-100 flex flex-col items-center text-center group hover:border-indigo-200 transition-colors">
              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
              <span className="text-3xl font-black text-slate-900">{userProfile?.totalQuestionsDone || 0}</span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Solved</span>
            </Card>
            <Card className="p-6 bg-white border-slate-100 flex flex-col items-center text-center group hover:border-indigo-200 transition-colors">
              <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Target className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-3xl font-black text-slate-900">{Math.round(userProfile?.accuracy || 0)}%</span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Accuracy</span>
            </Card>
          </div>

          {/* Weak Topics Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Weak Topics</h3>
              <Link href="/mastery" className="text-xs font-bold text-indigo-600 hover:underline">View All</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {weakTopics.length > 0 ? (
                weakTopics.map((item, i) => (
                  <Link 
                    href={`/practice?topic=${encodeURIComponent(item.topic)}`} 
                    key={i}
                    className="p-5 bg-white rounded-2xl border border-slate-100 flex items-center gap-4 hover:border-indigo-200 hover:shadow-md transition-all group"
                  >
                    <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center group-hover:bg-red-600 transition-colors">
                      <item.icon className="w-5 h-5 text-red-600 group-hover:text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-slate-900 truncate">{item.topic}</h4>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-red-500 rounded-full" style={{ width: `${item.proficiency}%` }}></div>
                        </div>
                        <span className="text-[10px] font-bold text-red-600">{item.proficiency}%</span>
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="col-span-full p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center">
                  <p className="text-slate-500 font-medium">No weak topics identified yet. Keep practicing!</p>
                </div>
              )}
            </div>
          </section>

          {/* Video Slider Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Recommended for You</h3>
              <div className="flex gap-2">
                <button className="p-2 bg-white border border-slate-100 rounded-full hover:bg-slate-50 transition-colors"><ChevronRight className="w-4 h-4 rotate-180" /></button>
                <button className="p-2 bg-white border border-slate-100 rounded-full hover:bg-slate-50 transition-colors"><ChevronRight className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
              {[
                { id: "vDqOoI-4Z6M", title: "Calculus Fundamentals", duration: "12:45", views: "1.2M" },
                { id: "vDqOoI-4Z6M", title: "Linear Algebra Mastery", duration: "15:20", views: "850K" },
                { id: "vDqOoI-4Z6M", title: "Probability & Statistics", duration: "10:15", views: "2.1M" }
              ].map((video, i) => (
                <div key={i} className="min-w-[280px] bg-white rounded-2xl border border-slate-100 overflow-hidden group cursor-pointer hover:shadow-lg transition-all">
                  <div className="relative h-40 bg-slate-100">
                    <Image 
                      src={`https://img.youtube.com/vi/${video.id}/mqdefault.jpg`}
                      alt={video.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors"></div>
                    <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      {video.duration}
                    </div>
                  </div>
                  <div className="p-4">
                    <h4 className="font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">{video.title}</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{video.views} views • 2 days ago</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Daily Target & Quick Actions */}
        <div className="space-y-8">
          {/* Daily Target */}
          <Card className="p-8 bg-gradient-to-br from-indigo-600 to-purple-700 text-white border-none shadow-xl shadow-indigo-200 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                  <Zap className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-black tracking-[0.2em] uppercase opacity-70">Daily Target</span>
              </div>
              <h4 className="text-2xl font-black mb-2">10 Questions</h4>
              <p className="text-indigo-100 text-sm mb-6">Complete your daily goal to maintain your streak.</p>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span>Progress</span>
                  <span>{userProfile?.dailyQuestionsDone || 0}/10</span>
                </div>
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, ((userProfile?.dailyQuestionsDone || 0) / 10) * 100)}%` }}
                    className="h-full bg-white rounded-full"
                  ></motion.div>
                </div>
              </div>
            </div>
          </Card>

          {/* Quick Actions */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Quick Actions</h3>
            <div className="grid grid-cols-1 gap-3">
              <Link href="/practice" className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all group">
                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                  <BrainCircuit className="w-5 h-5 text-indigo-600 group-hover:text-white" />
                </div>
                <span className="font-bold text-slate-900">Start Practice</span>
              </Link>
              <Link href="/assistant" className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all group">
                <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center group-hover:bg-purple-600 transition-colors">
                  <MessageSquare className="w-5 h-5 text-purple-600 group-hover:text-white" />
                </div>
                <span className="font-bold text-slate-900">Ask AI Tutor</span>
              </Link>
              <div className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all group cursor-pointer">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                  <GitMerge className="w-5 h-5 text-blue-600 group-hover:text-white" />
                </div>
                <span className="font-bold text-slate-900">Join Community</span>
              </div>
            </div>
          </section>
        </div>
      </div>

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
            <motion.div 
              animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.4, 0.2] }}
              transition={{ duration: 12, repeat: Infinity }}
              className="absolute top-[60%] right-[5%] w-24 h-24 rounded-full border border-white/10"
            />
          </div>

          <div className="relative z-10 py-20 flex flex-col items-center gap-24">
            {LEVELS.map((levelObj, i) => {
              const level = levelObj.id;
              const isUnlocked = (userProfile?.currentLevel || 1) >= level;
              const isCurrent = (userProfile?.currentLevel || 1) === level;
              
              return (
                <div key={level} className={`relative flex items-center gap-12 ${i % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}>
                  {/* Level Node */}
                  <div className="relative group/node">
                    {isCurrent && (
                      <div className="absolute inset-0 bg-indigo-400 rounded-full animate-ping opacity-20 scale-150"></div>
                    )}
                    <motion.div 
                      whileHover={{ scale: 1.1 }}
                      onClick={() => setSelectedLevel(levelObj)}
                      className={`w-20 h-20 rounded-full flex items-center justify-center border-4 transition-all duration-500 relative z-10 cursor-pointer ${
                        isUnlocked 
                          ? 'bg-white border-indigo-500 shadow-[0_0_40px_rgba(79,70,229,0.4)]' 
                          : 'bg-slate-900/80 border-slate-700 grayscale opacity-50'
                      }`}
                    >
                      <span className={`text-3xl ${isUnlocked ? '' : 'opacity-50'}`}>
                        {levelObj.icon}
                      </span>
                      {isCurrent && (
                        <div className="absolute -top-10 bg-white text-indigo-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl whitespace-nowrap">
                          You are here
                        </div>
                      )}
                      
                      {/* Flag Icon */}
                      <div className={`absolute -right-2 -bottom-2 w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2 ${
                        isUnlocked ? 'bg-indigo-600 border-white text-white' : 'bg-slate-800 border-slate-700 text-slate-500'
                      }`}>
                        <Flag className="w-4 h-4" />
                      </div>
                    </motion.div>
                    
                    {/* Connection Line */}
                    {i < LEVELS.length - 1 && (
                      <div className={`absolute top-full left-1/2 -translate-x-1/2 w-1 h-24 -z-10 ${
                        (userProfile?.currentLevel || 1) > level ? 'bg-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.5)]' : 'bg-slate-800'
                      }`}></div>
                    )}
                  </div>

                  {/* Level Info */}
                  <div className={`w-48 ${i % 2 === 0 ? 'text-left' : 'text-right'}`}>
                    <h4 className={`text-xl font-black mb-1 ${isUnlocked ? 'text-white' : 'text-slate-500'}`}>
                      {levelObj.name}
                    </h4>
                    <p className={`text-xs font-bold uppercase tracking-widest ${isUnlocked ? 'text-indigo-300' : 'text-slate-600'}`}>
                      {isUnlocked ? (isCurrent ? "Active Station" : "Mission Complete") : "Locked Sector"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Weak Topic Popup Modal */}
      {selectedWeakTopic && (
        <div className="fixed inset-0 z-[100] bg-[#131b2e]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.12)] animate-in zoom-in-95 duration-300 relative">
            <button 
              onClick={() => setSelectedWeakTopic(null)} 
              className="absolute top-6 right-6 w-8 h-8 bg-[#f2f3ff] rounded-full flex items-center justify-center text-[#464554] hover:bg-[#e0e4ff] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            
            <div className="p-8 pt-10">
              <div className="w-16 h-16 bg-[#f2f3ff] rounded-full flex items-center justify-center mb-6">
                <BrainCircuit className="w-8 h-8 text-[#2a14b4]" />
              </div>
              <h3 className="text-2xl font-black text-[#131b2e] mb-2">{selectedWeakTopic.title}</h3>
              <div className="inline-block bg-red-50 text-red-600 text-xs font-bold px-3 py-1 rounded-full mb-4">
                Current Mastery: {selectedWeakTopic.mastery}
              </div>
              <p className="text-[#464554] text-sm leading-relaxed mb-8">
                {selectedWeakTopic.desc}
              </p>
              
              <Link 
                href="/learn/calculus" 
                className="w-full bg-gradient-to-br from-[#2a14b4] to-[#4338ca] text-white font-bold py-4 rounded-full flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all shadow-[0_10px_20px_rgba(42,20,180,0.15)]"
              >
                <GraduationCap className="w-5 h-5" />
                Learn this Topic
              </Link>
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
