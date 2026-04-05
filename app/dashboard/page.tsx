"use client";

import { useState, useEffect, useRef } from "react";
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
  X,
  GraduationCap,
  Trophy,
  Star,
  Zap,
  TrendingUp,
  GitMerge,
  Flag,
  CheckCircle2,
  Lock,
  BarChart3,
  ArrowUpRight,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestore-utils";

const LEVELS = [
  { id: 1, name: "Foundations", icon: "🌱", prerequisites: "None", benefits: "Unlock basic arithmetic and logic puzzles." },
  { id: 2, name: "Orbitals", icon: "🛰️", prerequisites: "Level 1 Mastery", benefits: "Unlock algebra fundamentals and geometric intuition." },
  { id: 3, name: "Singularity", icon: "🕳️", prerequisites: "Level 2 Mastery", benefits: "Unlock advanced calculus and complex number systems." },
  { id: 4, name: "Galactic Core", icon: "⚛️", prerequisites: "Level 3 Mastery", benefits: "Unlock quantum mechanics and particle physics models." },
  { id: 5, name: "Nebula Flux", icon: "☁️", prerequisites: "Level 4 Mastery", benefits: "Unlock fluid dynamics and atmospheric modeling." },
  { id: 6, name: "Pulsar Pulse", icon: "⚡", prerequisites: "Level 5 Mastery", benefits: "Unlock signal processing and information theory." },
  { id: 7, name: "Event Horizon", icon: "🌌", prerequisites: "Level 6 Mastery", benefits: "Unlock general relativity and spacetime geometry." },
  { id: 8, name: "Supernova", icon: "💥", prerequisites: "Level 7 Mastery", benefits: "Unlock nuclear physics and stellar evolution." },
  { id: 9, name: "Quasar", icon: "💎", prerequisites: "Level 8 Mastery", benefits: "Unlock high-energy astrophysics and cosmic rays." },
  { id: 10, name: "The Apex", icon: "👑", prerequisites: "Level 9 Mastery", benefits: "Unlock grand unified theories and ultimate mastery." },
];

const STARS = Array.from({ length: 40 }).map((_, i) => ({
  id: i,
  width: (Math.floor(Math.random() * 2) + 1) + "px",
  height: (Math.floor(Math.random() * 2) + 1) + "px",
  top: Math.floor(Math.random() * 100) + "%",
  left: Math.floor(Math.random() * 100) + "%",
  opacity: (Math.random() * 0.7 + 0.3).toFixed(2),
  animationDelay: (Math.random() * 5).toFixed(2) + "s",
}));

const VIDEOS = [
  { id: "vDqOoI-4Z6M", title: "Calculus Fundamentals", subject: "Calculus", duration: "12:45", views: "1.2M" },
  { id: "vDqOoI-4Z6M", title: "Linear Algebra Mastery", subject: "Algebra", duration: "15:20", views: "850K" },
  { id: "vDqOoI-4Z6M", title: "Probability & Statistics", subject: "Statistics", duration: "10:15", views: "2.1M" },
];

function VideoSection() {
  const sliderRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);
  const didDrag = useRef(false);
  const [activeVideo, setActiveVideo] = useState<typeof VIDEOS[0] | null>(null);

  const onMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    didDrag.current = false;
    startX.current = e.pageX - (sliderRef.current?.offsetLeft || 0);
    scrollLeft.current = sliderRef.current?.scrollLeft || 0;
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !sliderRef.current) return;
    const x = e.pageX - sliderRef.current.offsetLeft;
    const walk = x - startX.current;
    if (Math.abs(walk) > 5) didDrag.current = true;
    sliderRef.current.scrollLeft = scrollLeft.current - walk;
  };

  const onMouseUp = () => { isDragging.current = false; };

  const handleCardClick = (video: typeof VIDEOS[0]) => {
    if (!didDrag.current) setActiveVideo(video);
  };

  return (
    <>
      <section className="space-y-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-indigo-500 uppercase">Watch & Learn</p>
          <h3 className="text-xl font-bold text-slate-900 mt-0.5">Recommended for You</h3>
        </div>

        {/* Draggable horizontal scroll — no scrollbar */}
        <div
          ref={sliderRef}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          className="flex gap-5 overflow-x-auto cursor-grab active:cursor-grabbing select-none"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {VIDEOS.map((video, i) => (
            <div
              key={i}
              onClick={() => handleCardClick(video)}
              className="min-w-[300px] sm:min-w-[340px] bg-white rounded-2xl border border-slate-100 overflow-hidden group hover:shadow-xl hover:border-indigo-200 transition-all flex-shrink-0 cursor-pointer"
            >
              <div className="relative h-52 bg-slate-100 overflow-hidden">
                <Image
                  src={`https://img.youtube.com/vi/${video.id}/mqdefault.jpg`}
                  alt={video.title}
                  fill
                  draggable={false}
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 bg-white/90 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <PlayCircle className="w-8 h-8 text-indigo-600" />
                  </div>
                </div>
                <div className="absolute bottom-3 right-3 bg-black/80 text-white text-[10px] font-bold px-2 py-1 rounded-md">
                  {video.duration}
                </div>
                <div className="absolute top-3 left-3 bg-indigo-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                  {video.subject}
                </div>
              </div>
              <div className="p-5">
                <h4 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors mb-1">
                  {video.title}
                </h4>
                <p className="text-xs text-slate-400 font-medium">{video.views} views · 2 days ago</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* YouTube Popup Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveVideo(null)}
            className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0f0f0f] rounded-3xl overflow-hidden w-full max-w-3xl shadow-2xl"
            >
              {/* 16:9 iframe */}
              <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={`https://www.youtube.com/embed/${activeVideo.id}?autoplay=1`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              {/* Info bar */}
              <div className="flex items-center justify-between px-6 py-4 gap-4">
                <div className="min-w-0">
                  <h4 className="font-bold text-white text-base truncate">{activeVideo.title}</h4>
                  <p className="text-slate-400 text-xs mt-0.5">{activeVideo.views} views · {activeVideo.duration}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <a
                    href={`https://www.youtube.com/watch?v=${activeVideo.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-full transition-colors"
                  >
                    <PlayCircle className="w-4 h-4" />
                    Buka di YouTube
                  </a>
                  <button
                    onClick={() => setActiveVideo(null)}
                    className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function QuickActionsSection() {
  const sliderRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);
  const didDrag = useRef(false);
  const router = useRouter();

  const onMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    didDrag.current = false;
    startX.current = e.pageX - (sliderRef.current?.offsetLeft || 0);
    scrollLeft.current = sliderRef.current?.scrollLeft || 0;
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !sliderRef.current) return;
    const x = e.pageX - sliderRef.current.offsetLeft;
    const walk = x - startX.current;
    if (Math.abs(walk) > 5) didDrag.current = true;
    sliderRef.current.scrollLeft = scrollLeft.current - walk;
  };

  const onMouseUp = () => { isDragging.current = false; };

  const handleCardClick = (e: React.MouseEvent, href: string) => {
    if (didDrag.current) {
      e.preventDefault();
    } else {
      router.push(href);
    }
  };

  return (
    <div 
      ref={sliderRef}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      className="md:col-span-3 flex gap-3 overflow-x-auto cursor-grab active:cursor-grabbing select-none pb-2"
      style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
    >
      {[
        { href: "/practice", icon: BrainCircuit, label: "Practice", sub: "Jump in", color: "indigo" },
        { href: "/tryout", icon: Target, label: "Try Out", sub: "IRT System", color: "orange" },
        { href: "/assistant", icon: MessageSquare, label: "AI Tutor", sub: "Get help", color: "violet" },
        { href: "/mastery", icon: BarChart3, label: "Mastery", sub: "Track progress", color: "emerald" },
      ].map(({ href, icon: Icon, label, sub, color }) => (
        <a
          key={href}
          href={href}
          onClick={(e) => handleCardClick(e, href)}
          className="min-w-[140px] flex-1 flex flex-col gap-3 p-4 bg-white rounded-2xl border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all group"
        >
          <div className={`w-10 h-10 bg-${color}-50 rounded-xl flex items-center justify-center group-hover:bg-${color}-600 transition-colors`}>
            <Icon className={`w-5 h-5 text-${color}-600 group-hover:text-white transition-colors`} />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm">{label}</p>
            <p className="text-slate-400 text-xs mt-0.5">{sub}</p>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors mt-auto self-end" />
        </a>
      ))}
    </div>
  );
}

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

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [selectedLevel, setSelectedLevel] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [weakTopics, setWeakTopics] = useState<any[]>([]);

  useEffect(() => {
    if (!loading && !user) router.push("/auth");
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      const userRef = doc(db, "users", user.uid);
      const unsubscribe = onSnapshot(userRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setUserProfile(data);
          const proficiencies = data.domainProficiency || {};
          const weak = MODULES_LIST
            .map(topic => ({ topic, proficiency: Math.round((proficiencies[topic] as number) || 0) }))
            .sort((a, b) => a.proficiency - b.proficiency)
            .slice(0, 3);
          setWeakTopics(weak);
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
      });
      return () => unsubscribe();
    }
  }, [user]);

  if (loading || !user) return null;

  const displayName = user.displayName || user.email?.split("@")[0] || "Scholar";
  const totalQuestions = userProfile?.totalQuestionsDone || 0;
  const accuracy = Math.round(userProfile?.accuracy || 0);
  const streak = userProfile?.streakCount || 0;
  const points = userProfile?.totalPoints || 0;
  const level = userProfile?.currentLevel || 1;
  const dailyDone = userProfile?.dailyQuestionsDone || 0;

  return (
    <div className="space-y-10 pb-16">

      {/* ── Hero Greeting ── */}
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-indigo-500 uppercase mb-1">Dashboard</p>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Welcome back,<br className="sm:hidden" /> {displayName} 👋
          </h1>
          <p className="text-slate-500 font-medium mt-2">
            Ready for today&apos;s mathematical deep dive?
          </p>
        </div>
        <div className="flex items-center gap-2 bg-orange-50 border border-orange-100 rounded-2xl px-5 py-3 self-start sm:self-auto">
          <Flame className="w-5 h-5 text-orange-500" />
          <span className="font-black text-orange-600 text-lg">{streak}</span>
          <span className="text-orange-500 font-semibold text-sm">day streak</span>
        </div>
      </section>

      {/* ── Stats Row ── */}
      <section className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
        {[
          { label: "Total Points", value: points.toLocaleString(), icon: Trophy, color: "indigo", colSpan: "col-span-2 sm:col-span-1" },
          { label: "Questions Solved", value: totalQuestions.toLocaleString(), icon: TrendingUp, color: "violet", colSpan: "col-span-1" },
          { label: "Accuracy", value: `${accuracy}%`, icon: Target, color: "emerald", colSpan: "col-span-1" },
        ].map(({ label, value, icon: Icon, color, colSpan }) => (
          <Card key={label} className={`p-4 sm:p-5 flex flex-col items-center text-center gap-2 sm:gap-3 border-slate-100 hover:border-indigo-200 transition-colors ${colSpan}`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-${color}-50`}>
              <Icon className={`w-5 h-5 text-${color}-600`} />
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-black text-slate-900">{value}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{label}</p>
            </div>
          </Card>
        ))}
      </section>

      {/* ── Daily Target + Quick Actions ── */}
      <section className="grid grid-cols-1 md:grid-cols-5 gap-5">
        {/* Daily Target */}
        <Card className="md:col-span-2 p-7 bg-gradient-to-br from-indigo-600 to-violet-700 text-white border-none shadow-xl shadow-indigo-200 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col h-full gap-4">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-black tracking-[0.2em] uppercase opacity-60">Daily Goal</span>
            </div>
            <div>
              <h4 className="text-2xl font-black">10 Questions</h4>
              <p className="text-indigo-200 text-sm mt-1">Complete your daily goal to keep your streak alive.</p>
            </div>
            <div className="mt-auto space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span>Progress</span>
                <span>{dailyDone}/10</span>
              </div>
              <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (dailyDone / 10) * 100)}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full bg-white rounded-full"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Quick Actions */}
        <QuickActionsSection />
      </section>

      {/* ── Weak Topics ── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-indigo-500 uppercase">Needs Attention</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">Weak Topics</h3>
          </div>
          <Link href="/mastery" className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1">
            View All <ChevronRight className="w-3 h-3" />
          </Link>
        </div>

        {weakTopics.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {weakTopics.map((item, i) => (
              <Link
                href={`/practice?topic=${encodeURIComponent(item.topic)}`}
                key={i}
                className="p-5 bg-white rounded-2xl border border-slate-100 hover:border-red-200 hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center group-hover:bg-red-500 transition-colors">
                    <BrainCircuit className="w-5 h-5 text-red-500 group-hover:text-white transition-colors" />
                  </div>
                  <span className="text-xs font-black text-red-500 bg-red-50 px-2.5 py-1 rounded-full">
                    {item.proficiency}%
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm mb-3">{item.topic}</h4>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-400 to-red-500 rounded-full transition-all"
                    style={{ width: `${item.proficiency}%` }}
                  />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center">
            <p className="text-slate-400 font-medium text-sm">No weak topics identified yet. Keep practicing!</p>
          </div>
        )}
      </section>

      {/* ── Recommended Videos ── */}
      <VideoSection />

      {/* ── Cosmic Voyage (Roadmap) — UNCHANGED ── */}
      <section className="pt-12 pb-20">
        <div className="text-center mb-16">
          <span className="text-indigo-600 font-bold tracking-widest text-xs uppercase mb-2 block">Your Journey</span>
          <h2 className="text-4xl font-black tracking-tight text-slate-900">Cosmic Voyage</h2>
          <p className="text-slate-500 mt-2">Progress through levels to unlock new mathematical dimensions</p>
        </div>

        <div className="relative max-w-4xl mx-auto px-4">
          {/* Immersive Space Background */}
          <div className="absolute inset-0 rounded-[3rem] bg-[#0a0b1e] overflow-hidden shadow-2xl">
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
                    animation: `pulse ${star.animationDelay} infinite`,
                  }}
                />
              ))}
            </div>
            <div className="absolute top-20 left-10 w-64 h-64 bg-indigo-600/20 rounded-full blur-[100px]" />
            <div className="absolute bottom-40 right-10 w-80 h-80 bg-purple-600/20 rounded-full blur-[120px]" />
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
              const lvl = levelObj.id;
              const isUnlocked = (userProfile?.currentLevel || 1) >= lvl;
              const isCurrent = (userProfile?.currentLevel || 1) === lvl;

              return (
                <div key={lvl} className={`relative flex items-center gap-4 sm:gap-12 ${i % 2 === 0 ? "flex-row" : "flex-row-reverse"}`}>
                  <div className="relative group/node">
                    {isCurrent && (
                      <div className="absolute inset-0 bg-indigo-400 rounded-full animate-ping opacity-20 scale-150" />
                    )}
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      onClick={() => setSelectedLevel(levelObj)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center border-4 transition-all duration-500 relative z-10 cursor-pointer ${
                        isUnlocked
                          ? "bg-white border-indigo-500 shadow-[0_0_40px_rgba(79,70,229,0.4)]"
                          : "bg-slate-900/80 border-slate-700 grayscale opacity-50"
                      }`}
                    >
                      <span className={`text-2xl sm:text-3xl ${isUnlocked ? "" : "opacity-50"}`}>{levelObj.icon}</span>
                      {isCurrent && (
                        <div className="absolute -top-8 sm:-top-10 bg-white text-indigo-600 px-2 sm:px-3 py-1 rounded-full text-[8px] sm:text-[10px] font-black uppercase tracking-widest shadow-xl whitespace-nowrap">
                          You are here
                        </div>
                      )}
                      <div className={`absolute -right-1 -bottom-1 sm:-right-2 sm:-bottom-2 w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shadow-lg border-2 ${
                        isUnlocked ? "bg-indigo-600 border-white text-white" : "bg-slate-800 border-slate-700 text-slate-500"
                      }`}>
                        <Flag className="w-3 h-3 sm:w-4 sm:h-4" />
                      </div>
                    </motion.div>
                    {i < LEVELS.length - 1 && (
                      <div className={`absolute top-full left-1/2 -translate-x-1/2 w-1 h-24 -z-10 ${
                        (userProfile?.currentLevel || 1) > lvl ? "bg-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.5)]" : "bg-slate-800"
                      }`} />
                    )}
                  </div>

                  <div className={`w-32 sm:w-48 ${i % 2 === 0 ? "text-left" : "text-right"}`}>
                    <h4 className={`text-lg sm:text-xl font-black mb-1 ${isUnlocked ? "text-white" : "text-slate-500"}`}>
                      {levelObj.name}
                    </h4>
                    <p className={`text-[10px] sm:text-xs font-bold uppercase tracking-widest ${isUnlocked ? "text-indigo-300" : "text-slate-600"}`}>
                      {isUnlocked ? (isCurrent ? "Active Station" : "Mission Complete") : "Locked Sector"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Level Detail Modal ── */}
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
                  <span className="text-indigo-600 font-black text-xs uppercase tracking-widest mb-1 block">
                    Level {selectedLevel.id}
                  </span>
                  <h3 className="text-3xl font-black text-slate-900">{selectedLevel.name}</h3>
                </div>
              </div>

              <div className="space-y-4 mb-10">
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-3 mb-2">
                    <Lock className="w-4 h-4 text-slate-400" />
                    <h4 className="font-bold text-slate-900 text-sm uppercase tracking-wider">Prerequisites</h4>
                  </div>
                  <p className="text-slate-600 text-sm font-medium leading-relaxed">{selectedLevel.prerequisites}</p>
                </div>
                <div className="p-5 bg-indigo-50 rounded-2xl border border-indigo-100">
                  <div className="flex items-center gap-3 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                    <h4 className="font-bold text-indigo-900 text-sm uppercase tracking-wider">Mission Benefits</h4>
                  </div>
                  <p className="text-indigo-800 text-sm font-medium leading-relaxed">{selectedLevel.benefits}</p>
                </div>
              </div>

              <Button onClick={() => setSelectedLevel(null)} className="w-full py-6 rounded-2xl text-lg font-black shadow-lg shadow-indigo-200">
                Understood
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
