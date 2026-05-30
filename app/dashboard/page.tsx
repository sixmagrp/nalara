"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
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
  ChevronLeft,
  X,
  Trophy,
  Zap,
  TrendingUp,
  Flag,
  CheckCircle2,
  Lock,
  BarChart3,
  ArrowUpRight,
  Award,
  Brain,
  Loader2,
} from "lucide-react";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import { MODULES as MODULES_DATA } from "@/lib/modules";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/LanguageContext";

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

const VIDEOS = [
  { id: "vDqOoI-4Z6M", title: "Kupas Tuntas Silogisme TIU", subject: "Penalaran Umum", duration: "12:45", views: "1.2M" },
  { id: "vDqOoI-4Z6M", title: "Trik Cepat Aljabar UTBK", subject: "P. Kuantitatif", duration: "15:20", views: "850K" },
  { id: "vDqOoI-4Z6M", title: "Analisis Jurnal Scientific SNBT", subject: "Lit. B. Inggris", duration: "10:15", views: "2.1M" },
];

const STARS = Array.from({ length: 40 }).map((_, i) => ({
  id: i,
  width: ((i % 2) + 1) + "px",
  height: ((i % 2) + 1) + "px",
  top: ((i * 17) % 100) + "%",
  left: ((i * 23) % 100) + "%",
  opacity: (((i % 5) * 0.1) + 0.3).toFixed(2),
  animationDelay: ((i % 10) * 0.5).toFixed(2) + "s",
}));

function VideoSection() {
  const { t } = useLanguage();
  const sliderRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeftValue = useRef(0); // Renamed to avoid confusion with internal scroll state
  const didDrag = useRef(false);
  const [activeVideo, setActiveVideo] = useState<typeof VIDEOS[0] | null>(null);

  // Scroll Indicators State
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = useCallback(() => {
    if (!sliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  }, []);

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [checkScroll]);

  const onMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    didDrag.current = false;
    startX.current = e.pageX - (sliderRef.current?.offsetLeft || 0);
    scrollLeftValue.current = sliderRef.current?.scrollLeft || 0;
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !sliderRef.current) return;
    const x = e.pageX - sliderRef.current.offsetLeft;
    const walk = x - startX.current;
    if (Math.abs(walk) > 5) didDrag.current = true;
    sliderRef.current.scrollLeft = scrollLeftValue.current - walk;
    checkScroll();
  };

  const onMouseUp = () => { isDragging.current = false; };

  const handleCardClick = (video: typeof VIDEOS[0]) => {
    if (!didDrag.current) setActiveVideo(video);
  };

  return (
    <>
      <section className="space-y-4 relative group">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#22C55E] uppercase">{t('dashboard.watchAndLearn')}</p>
          <h3 className="text-xl font-bold text-slate-900 mt-0.5">{t('dashboard.recommendedForYou')}</h3>
        </div>

        {/* Indicators Overlay */}
        <AnimatePresence>
          {canScrollLeft && (
            <motion.div 
              key="video-left-indicator"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="absolute left-0 bottom-[100px] z-20 pointer-events-none"
            >
              <div className="bg-white/40 backdrop-blur-md p-3 rounded-r-2xl border-y border-r border-white/20 shadow-xl shadow-green-100/20">
                <ChevronLeft className="w-6 h-6 text-[#22C55E] opacity-60 flex-shrink-0" />
              </div>
            </motion.div>
          )}
          {canScrollRight && (
            <motion.div 
              key="video-right-indicator"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="absolute right-0 bottom-[100px] z-20 pointer-events-none"
            >
              <div className="bg-white/40 backdrop-blur-md p-3 rounded-l-2xl border-y border-l border-white/20 shadow-xl shadow-green-100/20">
                <ChevronRight className="w-6 h-6 text-[#22C55E] opacity-60 flex-shrink-0" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Draggable horizontal scroll — no scrollbar */}
        <div
          ref={sliderRef}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          onScroll={checkScroll}
          className="flex gap-5 overflow-x-auto cursor-grab active:cursor-grabbing select-none"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {VIDEOS.map((video, i) => (
            <div
              key={i}
              onClick={() => handleCardClick(video)}
              className="min-w-[300px] sm:min-w-[340px] bg-white rounded-2xl border border-[#E2F0E8] overflow-hidden group hover:shadow-xl hover:border-[#22C55E]/40 transition-all flex-shrink-0 cursor-pointer"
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
                    <PlayCircle className="w-8 h-8 text-[#22C55E]" />
                  </div>
                </div>
                <div className="absolute bottom-3 right-3 bg-black/80 text-white text-[10px] font-bold px-2 py-1 rounded-md">
                  {video.duration}
                </div>
                <div className="absolute top-3 left-3 bg-[#22C55E] text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                  {video.subject}
                </div>
              </div>
              <div className="p-5">
                <h4 className="font-bold text-slate-900 group-hover:text-[#22C55E] transition-colors mb-1">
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
  const { t } = useLanguage();
  const sliderRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeftValue = useRef(0);
  const didDrag = useRef(false);
  const router = useRouter();

  // Scroll Indicators State
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    if (!sliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  }, []);

  useEffect(() => {
    checkScroll();
    // Re-check after a brief delay to ensure content is measured
    const timer = setTimeout(checkScroll, 100);
    window.addEventListener('resize', checkScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', checkScroll);
    };
  }, [checkScroll]);

  const onMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    didDrag.current = false;
    startX.current = e.pageX - (sliderRef.current?.offsetLeft || 0);
    scrollLeftValue.current = sliderRef.current?.scrollLeft || 0;
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !sliderRef.current) return;
    const x = e.pageX - sliderRef.current.offsetLeft;
    const walk = x - startX.current;
    if (Math.abs(walk) > 5) didDrag.current = true;
    sliderRef.current.scrollLeft = scrollLeftValue.current - walk;
    checkScroll();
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
    <div className="md:col-span-3 relative group">
      {/* Indicators Overlay */}
      <AnimatePresence>
        {canScrollLeft && (
          <motion.div 
            key="qa-left-indicator"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 pointer-events-none"
          >
            <div className="bg-white/40 backdrop-blur-md p-2 rounded-r-xl border-y border-r border-white/20 shadow-lg shadow-green-100/10">
              <ChevronLeft className="w-5 h-5 text-[#22C55E] opacity-50" />
            </div>
          </motion.div>
        )}
        {canScrollRight && (
          <motion.div 
            key="qa-right-indicator"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 pointer-events-none"
          >
            <div className="bg-white/40 backdrop-blur-md p-2 rounded-l-xl border-y border-l border-white/20 shadow-lg shadow-green-100/10">
              <ChevronRight className="w-5 h-5 text-[#22C55E] opacity-50" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div 
        ref={sliderRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onScroll={checkScroll}
        className="flex gap-3 overflow-x-auto cursor-grab active:cursor-grabbing select-none pb-2"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {[
          { href: "/practice",    icon: BrainCircuit, label: t('common.practice'),    sub: t('dashboard.jumpIn'),       iconBg: "bg-[#DCFCE7]",      iconColor: "text-[#22C55E]", featured: false },
          { href: "/tryout",      icon: Target,       label: t('common.tryout'),       sub: t('dashboard.irtSystem'),    iconBg: "bg-[#E0F2FE]",      iconColor: "text-[#0EA5E9]", featured: false },
          { href: "/leaderboard", icon: Trophy,       label: t('common.leaderboard'),  sub: t('dashboard.globalRanking'),iconBg: "bg-amber-50",       iconColor: "text-amber-500",  featured: false },
          { href: "/duel",        icon: Zap,          label: "Duel 1v1",               sub: "Tantang siswa lain",         iconBg: "bg-[#22C55E]/20",   iconColor: "text-green-300",  featured: true  },
          { href: "/mastery",     icon: BarChart3,    label: t('common.mastery'),      sub: t('dashboard.trackProgress'),iconBg: "bg-[#DCFCE7]",      iconColor: "text-[#22C55E]", featured: false },
        ].map(({ href, icon: Icon, label, sub, iconBg, iconColor, featured }, i) => (
          <motion.a
            key={href}
            href={href}
            onClick={(e) => handleCardClick(e, href)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -3, transition: { duration: 0.18 } }}
            className={`min-w-[140px] flex-1 flex flex-col gap-3 p-4 rounded-2xl border transition-shadow cursor-pointer select-none ${
              featured
                ? "bg-[#1A2E1F] border-white/10 hover:shadow-[0_8px_24px_rgba(26,46,31,0.4)]"
                : "bg-white border-[#E2F0E8] hover:border-[#22C55E]/40 hover:shadow-raised"
            }`}
          >
            <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center`}>
              <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
            <div>
              <p className={`font-bold text-sm ${featured ? "text-white" : "text-slate-900"}`}>{label}</p>
              <p className={`text-xs mt-0.5 ${featured ? "text-green-300/60" : "text-slate-400"}`}>{sub}</p>
            </div>
            <ArrowUpRight className={`w-4 h-4 mt-auto self-end ${featured ? "text-[#22C55E]" : "text-slate-300"}`} />
          </motion.a>
        ))}
      </div>
    </div>
  );
}

const MODULES_LIST = [
  "Penalaran Umum",
  "Pengetahuan Kuantitatif",
  "Pemahaman Umum",
  "PBM",
  "Lit. Bahasa Indonesia",
  "Lit. Bahasa Inggris",
  "Penalaran Matematika",
  "Matematika SMA"
];

export default function DashboardPage() {
  const { user, metadata, loading } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  const [selectedLevel, setSelectedLevel] = useState<any>(null);
  const userProfile = metadata;
  useEffect(() => {
    if (!loading && !user) router.push("/auth");
  }, [user, loading, router]);

  const weakTopics = useMemo(() => {
    if (!userProfile) return [];
    const proficiencies: any = userProfile.domainProficiency || {};
    return MODULES_LIST
      .map(topic => ({ topic, proficiency: Math.round((proficiencies[topic] as number) || 0) }))
      .sort((a, b) => a.proficiency - b.proficiency)
      .slice(0, 3);
  }, [userProfile]);

  // Pre-compute for useMemo (before early return to fix hooks order)
  const accuracy = userProfile ? Math.round(userProfile.accuracy || 0) : 0;
  const totalQuestions = userProfile?.totalQuestionsDone || 0;
  const domainProficiency = useMemo(() => userProfile?.domainProficiency || {}, [userProfile?.domainProficiency]);

  const displayProficiencies = useMemo(() => [
    { name: "P. Kuantitatif", key: "Pengetahuan Kuantitatif" },
    { name: "P. Matematika", key: "Penalaran Matematika" },
    { name: "Penalaran Umum", key: "Penalaran Umum" },
    { name: "Matematika SMA", key: "Matematika SMA" },
  ].map(p => {
    const score = Math.round(domainProficiency[p.key] || 0);
    return {
      name: p.name,
      score: score === 100 ? "Mastered" : `${score}%`,
      val: score,
      color: score === 100 ? "bg-gradient-to-r from-[#22C55E] to-[#16A34A]" : "bg-[#22C55E]",
      textClass: score === 100 ? "text-[#22C55E]" : "text-[#0D1F15]"
    };
  }), [domainProficiency]);

  const improvementOptions = useMemo(() => {
    const options: any[] = [];
    if (accuracy < 70 && accuracy > 0) {
      options.push({
        title: "Accuracy Boost",
        desc: "Focus on Easy questions to build confidence and precision.",
        icon: Target,
        color: "bg-red-50 text-red-600 border-red-100",
        href: "/practice"
      });
    }
    if (totalQuestions < 50) {
      options.push({
        title: "Volume Training",
        desc: "Solve more problems to improve your pattern recognition.",
        icon: Zap,
        color: "bg-amber-50 text-amber-600 border-amber-100",
        href: "/practice"
      });
    }
    weakTopics.slice(0, 2).forEach(({ topic, proficiency }) => {
      options.push({
        title: `Practice: ${topic}`,
        desc: `Your proficiency is ${proficiency}%. Practice now to improve.`,
        icon: Brain,
        color: "bg-purple-50 text-purple-600 border-purple-100",
        href: `/practice?topic=${encodeURIComponent(topic)}`
      });
    });
    const weakModules = MODULES_DATA
      .map(m => ({ ...m, proficiency: Math.round((domainProficiency[m.title] as number) || 0) }))
      .sort((a, b) => a.proficiency - b.proficiency);
    weakModules.slice(0, 2).forEach(m => {
      options.push({
        title: `Learn: ${m.title}`,
        desc: `Watch video lessons to strengthen your theoretical foundation.`,
        icon: BookOpen,
        color: "bg-blue-50 text-blue-600 border-blue-100",
        href: `/learn/${m.id}`
      });
    });
    if (options.length === 0) {
      options.push({
        title: "Maintain Excellence",
        desc: "You're doing great! Keep up the daily streak to stay sharp.",
        icon: Award,
        color: "bg-green-50 text-green-600 border-green-100",
        href: "/practice"
      });
    }
    return options;
  }, [accuracy, totalQuestions, weakTopics, domainProficiency]);

  if (loading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#22C55E] animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Entering Command Center...</p>
      </div>
    );
  }

  const displayName = user.displayName || user.email?.split("@")[0] || "Scholar";
  const streak = userProfile?.streakCount || 0;
  const points = userProfile?.totalPoints || 0;
  const gems = userProfile?.gems || 0;
  const level = userProfile?.currentLevel || 1;
  // Check if dailyQuestionsDone is from today (WIB timezone)
  const nowForDaily = new Date();
  const wibNow = new Date(nowForDaily.getTime() + (7 * 60 * 60 * 1000));
  const todayKey = wibNow.toISOString().split('T')[0];
  const lastActivityStr = userProfile?.preferences?.lastActivityDate as string | undefined;
  const lastActivityWib = lastActivityStr
    ? new Date(new Date(lastActivityStr).getTime() + (7 * 60 * 60 * 1000))
    : new Date(0);
  const lastActivityKey = lastActivityWib.toISOString().split('T')[0];
  const isActivityToday = todayKey === lastActivityKey;

  const dailyDone = isActivityToday ? (userProfile?.dailyQuestionsDone || 0) : 0;

  const isDailyGoalMet = dailyDone >= 10;

  // Weekly Streak Calculation
  const past7Days = [];
  const now = new Date();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - (i * 86400000) + (7 * 60 * 60 * 1000));
    const dateStr = d.toISOString().split('T')[0];
    const statsForDay = userProfile?.preferences?.dailyStats?.[dateStr] || { total: 0 };
    const isMet = statsForDay.total >= 10;
    past7Days.push({ dateStr, dayName: dayNames[d.getUTCDay()], isToday: i === 0, isMet });
  }

  // Accuracy Trend Logic (Last 7 Days)
  const accuracyTrend = [...Array(7)].map((_, i) => {
    const d = new Date();
    const wib = new Date(d.getTime() + (7 * 60 * 60 * 1000));
    wib.setUTCDate(wib.getUTCDate() - (6 - i));
    const key = wib.toISOString().split('T')[0];
    const stats = (userProfile?.preferences?.dailyStats || {})[key] || { correct: 0, total: 0 };
    const acc = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    const dayName = dayNames[wib.getUTCDay()];
    return { dayName, acc, key, total: stats.total, isToday: i === 6 };
  });


  return (
    <div className="w-full max-w-[1240px] mx-auto px-4 py-6 sm:px-6 sm:py-8 md:px-10 lg:py-14 space-y-6 sm:space-y-10">

      {/* ── Hero & Quick Actions ── */}
      <section className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="flex items-center gap-5">
            <Link
              href="/profile"
              className="w-16 h-16 md:w-20 md:h-20 rounded-full border-4 border-white shadow-xl overflow-hidden shrink-0 relative bg-gradient-to-br from-[#DCFCE7] to-[#bbf7d0] cursor-pointer hover:scale-105 active:scale-95 transition-all block"
            >
               {user.photoURL ? (
                 <Image 
                   src={user.photoURL} 
                   alt="Profile" 
                   width={80} 
                   height={80} 
                   className="w-full h-full object-cover" 
                   unoptimized
                 />
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-[#22C55E] font-bold text-3xl">
                   {(displayName || "S").charAt(0).toUpperCase()}
                 </div>
               )}
            </Link>
            <div>
              <p className="text-xs font-black tracking-[0.2em] text-[#22C55E] uppercase mb-1">{t('profile.scholarLevel')} {level}</p>
              <h1 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 leading-tight">
                {t('dashboard.welcomeBack')}, {displayName}!
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-100/50 p-1 rounded-full border border-slate-200/60 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-full px-4 py-2 text-white shadow-sm shadow-orange-100">
                 <Flame className="w-4 h-4 fill-white" />
                 <span className="font-black text-[10px] sm:text-xs whitespace-nowrap">{streak} {t('common.streak')}</span>
              </div>
              <button
                onClick={() => window.dispatchEvent(new Event("open-store"))}
                className="flex items-center gap-1.5 bg-white rounded-full px-4 py-2 text-slate-700 shadow-sm hover:bg-[#DCFCE7] hover:text-[#16A34A] transition-colors active:scale-95"
              >
                 <span className="text-sm leading-none">💎</span>
                 <span className="font-black text-[10px] sm:text-xs whitespace-nowrap">{gems} {t('common.gems')}</span>
              </button>
          </div>
        </div>
        <QuickActionsSection />
      </section>

      {/* ── Daily Briefing & Core Stats ── */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 p-5 sm:p-7 bg-gradient-to-br from-[#1A2E1F] to-[#16A34A] text-white border-none shadow-xl shadow-green-200 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col gap-6 h-full">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center backdrop-blur-sm ${isDailyGoalMet ? 'bg-orange-500/20 shadow-[0_0_20px_rgba(249,115,22,0.3)]' : 'bg-white/20'}`}>
                  {isDailyGoalMet ? <Flame className="w-6 h-6 text-orange-400" /> : <Zap className="w-6 h-6 text-white" />}
                </div>
                <div>
                  <h4 className="text-xl font-black">{isDailyGoalMet ? "Goal Completed!" : "Daily Goal"}</h4>
                  <p className="text-green-200 text-xs font-bold tracking-wider uppercase mt-0.5">
                    {isDailyGoalMet ? "Streak Extended" : `${10 - Math.min(10, dailyDone)} Questions Left`}
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-black tracking-widest px-3 py-1.5 bg-white/10 rounded-full">
                {Math.min(10, dailyDone)}/10
              </span>
            </div>
            {/* Weekly Streak Calendar */}
            <div className="mt-auto bg-white/10 rounded-2xl p-3 md:p-5 lg:p-3 xl:p-4 border border-white/20 shadow-inner backdrop-blur-md w-full">
              <div className="flex justify-center items-end gap-1.5 md:gap-3 lg:gap-1 xl:gap-2 w-full">
                {past7Days.map((day, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1 sm:gap-2">
                    <span className={`text-[8px] md:text-[9px] lg:text-[7px] xl:text-[8px] font-bold uppercase tracking-wider ${day.isToday ? 'text-white' : 'text-white/70'}`}>
                      {day.dayName.slice(0, 2)} {/* Abbreviate text heavily on narrow constraints */}
                    </span>
                    <div 
                      className={`w-6 h-6 md:w-8 md:h-8 lg:w-5 lg:h-5 xl:w-6 xl:h-6 2xl:w-7 2xl:h-7 rounded-full flex items-center justify-center transition-all duration-500 shrink-0
                        ${day.isMet 
                          ? 'bg-gradient-to-tr from-orange-400 to-red-500 shadow-[0_0_15px_rgba(249,115,22,0.6)] scale-110' 
                          : day.isToday 
                            ? 'bg-white/20 border border-white/40 border-dashed backdrop-blur-sm'
                            : 'bg-white/5 border border-white/10 opacity-70'
                        }`}
                    >
                      {day.isMet ? <Flame className="w-3 h-3 md:w-4 md:h-4 lg:w-2.5 lg:h-2.5 xl:w-3 xl:h-3 text-white" /> : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Points",   value: points.toLocaleString(),      icon: Trophy,     iconBg: "bg-[#FEF3C7]", iconColor: "text-[#F59E0B]", hoverBorder: "hover:border-[#FEF3C7]" },
            { label: "Solved",   value: totalQuestions.toLocaleString(), icon: TrendingUp, iconBg: "bg-[#DCFCE7]", iconColor: "text-[#22C55E]", hoverBorder: "hover:border-[#DCFCE7]" },
            { label: "Accuracy", value: `${accuracy}%`,               icon: Target,     iconBg: "bg-[#E0F2FE]", iconColor: "text-[#0EA5E9]", hoverBorder: "hover:border-[#E0F2FE]" },
            { label: "Level",    value: level,                         icon: Award,      iconBg: "bg-[#DCFCE7]", iconColor: "text-[#22C55E]", hoverBorder: "hover:border-[#DCFCE7]" },
          ].map(({ label, value, icon: Icon, iconBg, iconColor, hoverBorder }) => (
            <Card key={label} className={`p-5 flex flex-col items-center justify-center text-center gap-3 border-[#E2F0E8] ${hoverBorder} hover:shadow-md transition-all group`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg} group-hover:scale-110 transition-transform`}>
                <Icon className={`w-5 h-5 ${iconColor}`} />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 leading-none mb-1">{value}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* ── Recommendations ── */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold tracking-tight text-slate-900">
              {t('dashboard.improvementOptions')}
            </h3>
            <span className="px-2 py-0.5 bg-[#DCFCE7] text-[#22C55E] text-[10px] font-black rounded-full uppercase tracking-tighter">{t('dashboard.aiRecommended')}</span>
          </div>
          <Link href="/mastery" className="text-xs font-bold text-[#22C55E] hover:underline flex items-center gap-1">
            {t('dashboard.fullReport')} <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {improvementOptions.map((opt, i) => (
            <Link 
              href={opt.href} 
              key={i} 
              className={`p-4 sm:p-6 rounded-2xl border flex items-start gap-4 sm:gap-5 hover:shadow-lg transition-all active:scale-[0.98] ${opt.color}`}
            >
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">
                <opt.icon className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-base sm:text-lg mb-0.5 truncate">{opt.title}</h4>
                <p className="text-xs sm:text-sm opacity-80 leading-relaxed font-medium line-clamp-2 sm:line-clamp-none">{opt.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Analytics Grid ── */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Accuracy Trend */}
        <Card className="p-5 sm:p-8 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900">{t('dashboard.accuracyTrend')}</h3>
              <p className="text-sm text-slate-500 font-medium italic">{t('dashboard.historyOfPrecision')}</p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-black text-[#22C55E]">{accuracy}%</span>
              <p className="text-[10px] font-black text-[#16A34A] uppercase tracking-widest mt-1">{t('dashboard.averageAcc')}</p>
            </div>
          </div>
          {(() => {
            // Normalize bar heights against the highest value this week
            // so bars are always visually distinct. Min rendered height = 6% for
            // days that have data (so they never disappear), 0 for truly no-data days.
            const maxAcc = Math.max(...accuracyTrend.map((d) => d.acc), 1);
            const MIN_BAR_PCT = 6; // minimum visible height for days with data
            return (
              <div className="relative h-48 flex items-end justify-between gap-1 sm:gap-2 px-1">
                {accuracyTrend.map((day, i) => {
                  const hasData = day.total > 0;
                  const normalizedPct = hasData
                    ? Math.max(MIN_BAR_PCT, Math.round((day.acc / maxAcc) * 100))
                    : 0;
                  const isToday = day.isToday;

                  return (
                    <div key={day.key} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                      <div className="relative w-full h-full flex items-end">
                        {/* No-data placeholder — thin dotted line so column isn't blank */}
                        {!hasData && (
                          <div
                            className={`w-full rounded-t-xl border-2 border-dashed ${
                              isToday ? "border-[#22C55E]" : "border-slate-200"
                            }`}
                            style={{ height: "6%" }}
                          />
                        )}

                        {hasData && (
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${normalizedPct}%` }}
                            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                            className={`w-full rounded-t-xl relative cursor-pointer ${
                              isToday
                                ? "bg-[#22C55E] shadow-lg shadow-green-100"
                                : "bg-[#DCFCE7] hover:bg-[#22C55E]/40"
                            }`}
                          >
                            {/* Tooltip */}
                            <div className="absolute -top-11 left-1/2 -translate-x-1/2 bg-slate-950 text-white text-[10px] px-2.5 py-1.5 rounded-lg font-bold opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap z-20 shadow-xl border border-white/10">
                              {day.acc}% · {day.total} soal
                            </div>
                          </motion.div>
                        )}
                      </div>
                      <span className={`text-[10px] font-black tracking-widest transition-colors ${isToday ? "text-[#22C55E]" : "text-slate-400"}`}>
                        {day.dayName}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </Card>

        {/* Domain Proficiency */}
        <Card className="p-5 sm:p-8 shadow-sm hover:shadow-md transition-shadow bg-slate-50 border-none">
          <h3 className="text-xl font-bold tracking-tight text-slate-900 mb-8">
            Domain Proficiency
          </h3>
          <div className="space-y-6">
            {displayProficiencies.map((topic) => (
              <Link href="/learn" key={topic.name} className="block space-y-3 group cursor-pointer active:scale-[0.99] transition-transform">
                <div className="flex justify-between items-center">
                  <span
                    className={`text-sm font-black group-hover:underline ${topic.textClass || "text-slate-900"}`}
                  >
                    {topic.name}
                  </span>
                  <span
                    className={`text-sm font-mono font-black ${topic.textClass || "text-slate-500"}`}
                  >
                    {topic.score}
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${topic.color}`}
                    style={{ width: `${topic.val}%` }}
                  ></div>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </section>

      {/* ── Activity Feed ── */}
      <ActivityFeed userId={user.uid} />

      {/* ── Recommended Videos ── */}
      <VideoSection />

      {/* ── Scholar's Journey (Level Roadmap) ── */}
      <section className="pt-10 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <span className="text-[#22C55E] font-black tracking-[0.2em] text-[10px] uppercase mb-1 block">Your Journey</span>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-black tracking-tight text-slate-900">Scholar&apos;s Path</h2>
              <p className="text-slate-500 text-sm mt-1">Click any station to unlock its secrets</p>
            </div>
            {/* Compact progress pill */}
            <div className="flex items-center gap-2 bg-[#1A2E1F] px-4 py-2 rounded-full shrink-0">
              <span className="text-white font-black text-sm">Lv.{userProfile?.currentLevel || 1}</span>
              <span className="text-white/30 text-xs">/ {LEVELS.length}</span>
            </div>
          </div>
        </motion.div>

        {/* Level progress strip */}
        <div className="flex gap-1 mb-5">
          {LEVELS.map((l) => {
            const cur = userProfile?.currentLevel || 1;
            return (
              <div
                key={l.id}
                className={`h-1 flex-1 rounded-full transition-all duration-700 ${
                  cur === l.id
                    ? "bg-[#22C55E] shadow-[0_0_8px_rgba(34,197,94,0.8)]"
                    : cur > l.id
                    ? "bg-[#22C55E]/50"
                    : "bg-[#E2F0E8]"
                }`}
              />
            );
          })}
        </div>

        {/* Forest path container */}
        <div className="relative rounded-[2rem] overflow-hidden bg-gradient-to-b from-[#1A2E1F] to-[#0D1F15] border border-[#22C55E]/10 shadow-2xl">
          {/* Dot grid texture */}
          <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(#22C55E_1px,transparent_1px)] [background-size:22px_22px] pointer-events-none" />
          {/* Ambient glows */}
          <div className="absolute top-16 left-8 w-80 h-80 bg-[#22C55E]/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-16 right-8 w-64 h-64 bg-[#22C55E]/6 rounded-full blur-[100px] pointer-events-none" />
          {/* Firefly particles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {STARS.slice(0, 20).map((star) => (
              <div
                key={star.id}
                className="absolute bg-[#22C55E] rounded-full"
                style={{
                  width: star.width,
                  height: star.height,
                  top: star.top,
                  left: star.left,
                  opacity: Number(star.opacity) * 0.3,
                  animation: `pulse ${star.animationDelay} infinite`,
                }}
              />
            ))}
          </div>

          {/* Central track line */}
          <div className="absolute left-1/2 top-8 bottom-8 w-px -translate-x-1/2 bg-gradient-to-b from-[#22C55E]/40 via-[#22C55E]/15 to-transparent pointer-events-none" />

          <div className="relative z-10 px-4 sm:px-10 py-8 flex flex-col gap-3">
            {LEVELS.map((levelObj, i) => {
              const lvl = levelObj.id;
              const isUnlocked = (userProfile?.currentLevel || 1) >= lvl;
              const isCurrent = (userProfile?.currentLevel || 1) === lvl;
              const isLeft = i % 2 === 0;

              return (
                <motion.div
                  key={lvl}
                  initial={{ opacity: 0, x: isLeft ? -24 : 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ delay: i * 0.04, type: "spring", stiffness: 280, damping: 24 }}
                  className={`flex items-center gap-3 ${isLeft ? "flex-row" : "flex-row-reverse"}`}
                >
                  {/* Info card */}
                  <motion.button
                    whileHover={isUnlocked ? { scale: 1.02, y: -1 } : {}}
                    whileTap={isUnlocked ? { scale: 0.98 } : {}}
                    onClick={() => setSelectedLevel(levelObj)}
                    className={`flex-1 flex items-center gap-3 px-4 py-3.5 rounded-2xl border text-left transition-all duration-200 ${
                      isCurrent
                        ? "bg-[#22C55E]/15 border-[#22C55E]/35 shadow-[0_0_28px_rgba(34,197,94,0.1)]"
                        : isUnlocked
                        ? "bg-white/[0.06] border-white/10 hover:bg-white/[0.10] hover:border-white/20 cursor-pointer"
                        : "bg-white/[0.02] border-white/5 opacity-45 cursor-default"
                    }`}
                  >
                    {/* Icon badge */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                      isCurrent ? "bg-[#22C55E]/25" : isUnlocked ? "bg-white/8" : "bg-white/4"
                    }`}>
                      {isUnlocked ? levelObj.icon : <Lock className="w-4 h-4 text-slate-600" />}
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-black text-sm leading-none ${isUnlocked ? "text-white" : "text-slate-600"}`}>
                          {levelObj.name}
                        </span>
                        {isCurrent && (
                          <span className="text-[9px] font-black uppercase tracking-widest bg-[#22C55E] text-white px-2 py-0.5 rounded-full leading-none">
                            Here
                          </span>
                        )}
                      </div>
                      <p className={`text-[10px] mt-1 leading-relaxed line-clamp-1 ${
                        isCurrent ? "text-[#22C55E]/70" : isUnlocked ? "text-white/35" : "text-slate-700"
                      }`}>{levelObj.benefits}</p>
                    </div>

                    {/* Level number */}
                    <span className={`text-xs font-black shrink-0 tabular-nums ${
                      isCurrent ? "text-[#22C55E]" : isUnlocked ? "text-white/25" : "text-slate-700"
                    }`}>
                      {lvl < 10 ? `0${lvl}` : lvl}
                    </span>
                  </motion.button>

                  {/* Central node */}
                  <div className="relative flex-shrink-0 w-9 flex justify-center">
                    {isCurrent && (
                      <motion.div
                        className="absolute inset-0 bg-[#22C55E] rounded-full"
                        animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                      />
                    )}
                    <div className={`relative w-9 h-9 rounded-full border-2 flex items-center justify-center text-xs font-black transition-all ${
                      isCurrent
                        ? "bg-[#22C55E] border-[#22C55E] text-white shadow-[0_0_16px_rgba(34,197,94,0.6)]"
                        : isUnlocked
                        ? "bg-[#1A2E1F] border-[#22C55E]/50 text-[#22C55E]/70"
                        : "bg-[#0D1F15] border-white/10 text-slate-700"
                    }`}>
                      {isCurrent ? <Flag className="w-3.5 h-3.5" /> : isUnlocked ? "✓" : lvl}
                    </div>
                  </div>

                  {/* Filler (mirror of card width) */}
                  <div className="flex-1" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Level Detail Modal ── */}
      {selectedLevel && (
        <div className="fixed inset-0 z-[100] bg-[#1A2E1F]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 relative">
            <button
              onClick={() => setSelectedLevel(null)}
              className="absolute top-6 right-6 w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-10">
              <div className="flex items-center gap-6 mb-8">
                <div className="w-20 h-20 bg-[#DCFCE7] rounded-3xl flex items-center justify-center text-5xl shadow-inner">
                  {selectedLevel.icon}
                </div>
                <div>
                  <span className="text-[#22C55E] font-black text-xs uppercase tracking-widest mb-1 block">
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
                <div className="p-5 bg-[#DCFCE7] rounded-2xl border border-[#DCFCE7]">
                  <div className="flex items-center gap-3 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                    <h4 className="font-bold text-[#0D1F15] text-sm uppercase tracking-wider">Mission Benefits</h4>
                  </div>
                  <p className="text-[#16A34A] text-sm font-medium leading-relaxed">{selectedLevel.benefits}</p>
                </div>
              </div>

              <Button onClick={() => setSelectedLevel(null)} className="w-full py-6 rounded-2xl text-lg font-black shadow-lg shadow-green-200">
                Understood
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
