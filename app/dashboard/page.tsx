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
  Check,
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
        tag: "Performance",
        iconBg: "bg-amber-100", iconColor: "text-amber-600",
        accent: "border-l-amber-400", progress: accuracy, progressColor: "bg-amber-400",
        href: "/practice"
      });
    }
    if (totalQuestions < 50) {
      options.push({
        title: "Volume Training",
        desc: "Solve more problems to improve your pattern recognition.",
        icon: Zap,
        tag: "Grind",
        iconBg: "bg-[#DCFCE7]", iconColor: "text-[#22C55E]",
        accent: "border-l-[#22C55E]", progress: Math.round((totalQuestions / 50) * 100), progressColor: "bg-[#22C55E]",
        href: "/practice"
      });
    }
    weakTopics.slice(0, 2).forEach(({ topic, proficiency }) => {
      options.push({
        title: topic,
        desc: `Proficiency ${proficiency}% — latihan sekarang untuk meningkat.`,
        icon: Brain,
        tag: "Practice",
        iconBg: "bg-[#DCFCE7]", iconColor: "text-[#16A34A]",
        accent: "border-l-[#16A34A]", progress: proficiency, progressColor: "bg-[#22C55E]",
        href: `/practice?topic=${encodeURIComponent(topic)}`
      });
    });
    const weakModules = MODULES_DATA
      .map(m => ({ ...m, proficiency: Math.round((domainProficiency[m.title] as number) || 0) }))
      .sort((a, b) => a.proficiency - b.proficiency);
    weakModules.slice(0, 2).forEach(m => {
      options.push({
        title: m.title,
        desc: "Tonton video untuk perkuat fondasi teori kamu.",
        icon: BookOpen,
        tag: "Learn",
        iconBg: "bg-slate-100", iconColor: "text-slate-600",
        accent: "border-l-slate-400", progress: Math.round((domainProficiency[m.title] as number) || 0), progressColor: "bg-slate-400",
        href: `/learn/${m.id}`
      });
    });
    if (options.length === 0) {
      options.push({
        title: "Maintain Excellence",
        desc: "Kamu sudah bagus! Jaga streak harian untuk tetap tajam.",
        icon: Award,
        tag: "Top Form",
        iconBg: "bg-[#DCFCE7]", iconColor: "text-[#22C55E]",
        accent: "border-l-[#22C55E]", progress: 100, progressColor: "bg-[#22C55E]",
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

  // RATA-RATA: only count days where the user actually answered questions.
  // Days with 0 answers (no practice) are excluded so they don't drag the average down.
  const activeDaysThisWeek = accuracyTrend.filter(d => d.total > 0);
  const weekAvgAccuracy = activeDaysThisWeek.length > 0
    ? Math.round(activeDaysThisWeek.reduce((sum, d) => sum + d.acc, 0) / activeDaysThisWeek.length)
    : accuracy; // fallback to lifetime accuracy if no data this week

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

        {/* Daily Challenge entry */}
        {(() => {
          const todayKey = new Date(Date.now() + 7 * 3600 * 1000).toISOString().split("T")[0];
          const dc = (userProfile?.preferences as any)?.dailyChallenge?.[todayKey];
          const isDone = dc?.completed;
          return (
            <Link href="/daily-challenge" className="lg:col-span-3 group block">
              <Card className={`p-5 border-2 transition-all ${isDone ? "border-[#22C55E]/30 bg-[#f0fdf4]" : "border-amber-200 bg-amber-50 hover:border-amber-400 hover:shadow-md"}`}>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${isDone ? "bg-[#DCFCE7]" : "bg-amber-100"}`}>
                      {isDone ? "✅" : "🔥"}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900 text-sm">Daily Challenge</span>
                        <span className="text-[10px] font-black px-2 py-0.5 bg-amber-400 text-white rounded-full uppercase">2× Gems</span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        {isDone ? `Selesai! Skor ${dc.score}/5 · +${dc.gems || 0} 💎` : "5 soal eksklusif · Reset tiap tengah malam WIB"}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className={`w-5 h-5 shrink-0 ${isDone ? "text-[#22C55E]" : "text-amber-500"} group-hover:translate-x-1 transition-transform`} />
                </div>
              </Card>
            </Link>
          );
        })()}

        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {([
            {
              label: "Points", value: points.toLocaleString(), icon: Trophy,
              bg: "from-amber-400 to-orange-500",
              glow: "hover:shadow-[0_8px_24px_rgba(251,146,60,0.45)]",
              shine: "rgba(251,191,36,0.25)",
            },
            {
              label: "Solved", value: totalQuestions.toLocaleString(), icon: TrendingUp,
              bg: "from-[#22C55E] to-[#16A34A]",
              glow: "hover:shadow-[0_8px_24px_rgba(34,197,94,0.45)]",
              shine: "rgba(134,239,172,0.2)",
            },
            {
              label: "Accuracy", value: `${accuracy}%`, icon: Target,
              bg: "from-teal-400 to-emerald-600",
              glow: "hover:shadow-[0_8px_24px_rgba(52,211,153,0.45)]",
              shine: "rgba(110,231,183,0.25)",
            },
            {
              label: "Level", value: level, icon: Award,
              bg: "from-[#1A2E1F] to-[#0a150c]",
              glow: "hover:shadow-[0_8px_24px_rgba(34,197,94,0.35)]",
              shine: "rgba(34,197,94,0.15)",
            },
          ] as const).map(({ label, value, icon: Icon, bg, glow, shine }) => (
            <motion.div
              key={label}
              whileHover={{ y: -4, scale: 1.03 }}
              transition={{ type: "spring", stiffness: 340, damping: 22 }}
              className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${bg} ${glow} p-5 flex flex-col items-center justify-center text-center gap-3 shadow-md transition-shadow cursor-default select-none`}
            >
              {/* Top-right shine blob */}
              <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full blur-xl pointer-events-none" style={{ background: shine }} />
              {/* Icon */}
              <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 shadow-inner">
                <Icon className="w-5 h-5 text-white drop-shadow" />
              </div>
              {/* Value */}
              <div>
                <p className="text-2xl font-black text-white leading-none mb-1 drop-shadow">{value}</p>
                <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">{label}</p>
              </div>
            </motion.div>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {improvementOptions.map((opt, i) => (
            <Link
              href={opt.href}
              key={i}
              className={`group relative bg-white border border-[#E2F0E8] border-l-4 ${opt.accent} rounded-2xl p-4 sm:p-5 flex items-start gap-4 hover:shadow-md hover:border-r-[#E2F0E8] hover:border-t-[#E2F0E8] hover:border-b-[#E2F0E8] transition-all active:scale-[0.98]`}
            >
              {/* Icon */}
              <div className={`w-11 h-11 rounded-xl ${opt.iconBg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                <opt.icon className={`w-5 h-5 ${opt.iconColor}`} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-full ${opt.iconBg} ${opt.iconColor}`}>
                    {opt.tag}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 truncate">{opt.title}</h4>
                <p className="text-xs text-slate-400 font-medium mt-0.5 line-clamp-1">{opt.desc}</p>

                {/* Progress bar */}
                <div className="mt-2.5 h-1 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${opt.progressColor}`}
                    style={{ width: `${Math.max(3, Math.min(100, opt.progress))}%` }}
                  />
                </div>
                <p className="text-[9px] text-slate-300 font-bold mt-1">{opt.progress}% progress</p>
              </div>

              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#22C55E] shrink-0 mt-1 transition-colors" />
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
              <span className="text-3xl font-black text-[#22C55E]">{weekAvgAccuracy}%</span>
              <p className="text-[10px] font-black text-[#16A34A] uppercase tracking-widest mt-1">
                {t('dashboard.averageAcc')}
                {activeDaysThisWeek.length > 0 && (
                  <span className="text-[#9DBDAA] normal-case font-medium ml-1">
                    ({activeDaysThisWeek.length} hari aktif)
                  </span>
                )}
              </p>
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

        {/* Module Completion Bars — Zeigarnik effect */}
        <Card className="p-5 sm:p-8 shadow-sm hover:shadow-md transition-shadow border-none">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold tracking-tight text-slate-900">Progres Modul</h3>
            <Link href="/learn" className="text-xs font-black text-[#22C55E] hover:underline flex items-center gap-1">
              Semua Modul <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-4">
            {MODULES_DATA.map((mod) => {
              const completedIds: number[] = (userProfile?.completedLessons as any)?.[mod.domainKey] || [];
              const done = completedIds.length;
              const total = mod.totalLessons;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const isComplete = done >= total;
              return (
                <Link key={mod.id} href={`/learn/${mod.id}`} className="block group">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-sm font-bold text-slate-700 group-hover:text-[#22C55E] transition-colors truncate max-w-[200px]">
                      {mod.title}
                    </span>
                    <span className={`text-[10px] font-black shrink-0 ml-2 ${isComplete ? "text-[#22C55E]" : "text-slate-400"}`}>
                      {done}/{total}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.7, delay: 0.05 * parseInt(mod.id) }}
                      className={`h-full rounded-full ${isComplete ? "bg-[#22C55E]" : pct > 0 ? "bg-amber-400" : "bg-slate-200"}`}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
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

      {/* ── Scholar's Path ── */}
      <section className="pt-10 pb-20">
        {/* Section header */}
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-8">
          <p className="text-[10px] font-black tracking-[0.22em] text-[#22C55E] uppercase mb-2">Your Journey</p>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 leading-tight">
                Scholar&apos;s Path
              </h2>
              <p className="text-slate-500 text-sm mt-1.5 font-medium">
                Lewati setiap stasiun untuk membuka kemampuan baru
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-2 bg-[#1A2E1F] px-4 py-2.5 rounded-full shadow-sm">
              <span className="text-[#22C55E] font-black text-sm leading-none">Lv.{userProfile?.currentLevel || 1}</span>
              <span className="text-white/25 text-xs font-medium leading-none">/ {LEVELS.length}</span>
            </div>
          </div>
        </motion.div>

        {/* Overall progress bar */}
        <div className="flex gap-1.5 mb-6">
          {LEVELS.map((l) => {
            const cur = userProfile?.currentLevel || 1;
            return (
              <div key={l.id} className={`h-1.5 flex-1 rounded-full transition-all duration-700 ${
                cur > l.id  ? "bg-[#22C55E]"
                : cur === l.id ? "bg-[#22C55E] shadow-[0_0_10px_rgba(34,197,94,0.7)]"
                : "bg-[#E2F0E8]"
              }`} />
            );
          })}
        </div>

        {/* ── Current Section Banner ── */}
        {(() => {
          const cur = userProfile?.currentLevel || 1;
          const phases = [
            { from: 1, to: 3, section: 1, label: "Fondasi",    desc: "Logika & penalaran dasar",       icon: "🌱" },
            { from: 4, to: 6, section: 2, label: "Eksplorasi", desc: "Aljabar, geometri & statistika",  icon: "🛰️" },
            { from: 7, to: 9, section: 3, label: "Penguasaan", desc: "Kalkulus & fisika terapan",       icon: "⚡" },
            { from: 10, to: 10, section: 4, label: "Puncak",   desc: "Teori terpadu & kepenguasaan",    icon: "👑" },
          ];
          const phase = phases.find(p => cur >= p.from && cur <= p.to) || phases[0];
          const currentLevelObj = LEVELS[cur - 1];
          return (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 flex items-center gap-3 bg-[#1A2E1F] rounded-2xl px-5 py-3.5 border border-[#22C55E]/20 shadow-lg"
            >
              <div className="w-10 h-10 rounded-xl bg-[#22C55E]/15 flex items-center justify-center text-xl shrink-0">
                {phase.icon}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[9px] font-black tracking-[0.2em] text-[#4ade80]/60 uppercase">
                    Section {phase.section}
                  </span>
                  <span className="text-[9px] text-white/20">·</span>
                  <span className="text-[9px] font-bold text-white/30 uppercase tracking-wide">{phase.desc}</span>
                </div>
                <p className="text-sm font-black text-white leading-none">
                  {phase.label} — {currentLevelObj?.name}
                </p>
              </div>
              <div className="ml-auto shrink-0">
                <span className="flex items-center gap-1.5 bg-[#22C55E]/15 border border-[#22C55E]/25 px-3 py-1.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
                  <span className="text-[10px] font-black text-[#4ade80]">Active</span>
                </span>
              </div>
            </motion.div>
          );
        })()}

        {/* ── Game map — Duolingo style ── */}
        <div className="relative rounded-[2.5rem] overflow-hidden border border-[#22C55E]/20 shadow-[0_20px_60px_rgba(0,0,0,0.15)]"
          style={{ background: "linear-gradient(180deg, #bfdbfe 0%, #93c5fd 8%, #7dd3a8 30%, #4ade80 55%, #22c55e 100%)" }}
        >
          {/* Sky clouds */}
          <div className="absolute top-6 left-10 w-20 h-8 bg-white/70 rounded-full blur-sm pointer-events-none" />
          <div className="absolute top-3 left-32 w-14 h-6 bg-white/60 rounded-full blur-sm pointer-events-none" />
          <div className="absolute top-10 right-10 w-18 h-7 bg-white/60 rounded-full blur-sm pointer-events-none" />
          <div className="absolute top-5 right-28 w-12 h-5 bg-white/50 rounded-full blur-sm pointer-events-none" />

          {/* Ground texture bands */}
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#16a34a]/30 to-transparent pointer-events-none" />

          {/* ── Scrollable map area ── */}
          <div className="overflow-x-hidden overflow-y-auto no-scrollbar py-6 px-4">

            {/* Fixed-size coordinate space, centered */}
            {(() => {
              const CW = 480;
              const CH = 1160;
              const cur = userProfile?.currentLevel || 1;

              /* ── Node positions (same as before) ── */
              const nodePos = [
                { x: 240, y: 108 },
                { x: 355, y: 208 },
                { x: 408, y: 316 },
                { x: 346, y: 456 },
                { x: 240, y: 556 },
                { x: 134, y: 654 },
                { x: 74,  y: 780 },
                { x: 133, y: 882 },
                { x: 240, y: 980 },
                { x: 348, y: 1090 },
              ];

              /* ── Node type icons per level ── */
              const nodeTypes = ["📖","⭐","🎯","📖","⭐","🎯","📖","⭐","🎯","👑"];

              /* ── Path segments ── */
              const segs = [
                { d: "M 240,108 C 280,140 328,178 355,208",    f: 1, t: 2  },
                { d: "M 355,208 C 374,228 408,278 408,316",    f: 2, t: 3  },
                { d: "M 408,316 C 408,355 378,418 346,456",    f: 3, t: 4  },
                { d: "M 346,456 C 313,490 268,524 240,556",    f: 4, t: 5  },
                { d: "M 240,556 C 212,580 158,628 134,654",    f: 5, t: 6  },
                { d: "M 134,654 C 108,682 74,742 74,780",      f: 6, t: 7  },
                { d: "M 74,780  C 74,820 104,858 133,882",     f: 7, t: 8  },
                { d: "M 133,882 C 160,906 208,954 240,980",    f: 8, t: 9  },
                { d: "M 240,980 C 270,1004 316,1058 348,1090", f: 9, t: 10 },
              ];

              /* ── Section banners (Duolingo-style pills) ── */
              const banners = [
                { y: 16,   num: 1, label: "Fondasi",    desc: "Logika & penalaran dasar",        from: 1  },
                { y: 364,  num: 2, label: "Eksplorasi",  desc: "Aljabar, geometri & statistika",  from: 4  },
                { y: 684,  num: 3, label: "Penguasaan",  desc: "Kalkulus & fisika terapan",       from: 7  },
                { y: 1014, num: 4, label: "Puncak",      desc: "Teori terpadu & kepenguasaan",    from: 10 },
              ];

              return (
                <div className="relative mx-auto select-none" style={{ width: CW, height: CH }}>
                  {/* ── SVG winding road ── */}
                  <svg
                    width={CW} height={CH}
                    viewBox={`0 0 ${CW} ${CH}`}
                    className="absolute inset-0"
                    style={{ zIndex: 1 }}
                  >
                    <defs>
                      <filter id="roadShadow">
                        <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="rgba(0,0,0,0.18)" />
                      </filter>
                    </defs>

                    {segs.map((seg, idx) => {
                      const done   = cur > seg.t;
                      const active = cur === seg.f || cur === seg.t;
                      return (
                        <g key={idx}>
                          {/* Road base shadow */}
                          <path d={seg.d} fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="46" strokeLinecap="round" strokeLinejoin="round" />
                          {/* Road surface */}
                          <path d={seg.d} fill="none"
                            stroke={done ? "#86efac" : active ? "#bbf7d0" : "rgba(255,255,255,0.55)"}
                            strokeWidth="38" strokeLinecap="round" strokeLinejoin="round"
                          />
                          {/* Road inner (lighter center) */}
                          <path d={seg.d} fill="none"
                            stroke={done ? "#4ade80" : active ? "#d1fae5" : "rgba(255,255,255,0.75)"}
                            strokeWidth="26" strokeLinecap="round" strokeLinejoin="round"
                          />
                          {/* Dashes */}
                          <path d={seg.d} fill="none"
                            stroke={done || active ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.35)"}
                            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                            strokeDasharray="14 20"
                          />
                        </g>
                      );
                    })}

                    {/* Decorative trees along the path */}
                    {[
                      { x: 52,  y: 220 }, { x: 442, y: 260 },
                      { x: 38,  y: 480 }, { x: 460, y: 420 },
                      { x: 420, y: 600 }, { x: 36,  y: 700 },
                      { x: 455, y: 820 }, { x: 38,  y: 960 },
                      { x: 450, y: 1000},
                    ].map((t, i) => (
                      <text key={i} x={t.x} y={t.y} fontSize="22" textAnchor="middle" style={{ userSelect: "none" }}>🌲</text>
                    ))}
                    {/* Stars */}
                    {[
                      { x: 80,  y: 140 }, { x: 410, y: 170 },
                      { x: 460, y: 530 }, { x: 24,  y: 560 },
                      { x: 38,  y: 840 }, { x: 442, y: 870 },
                    ].map((s, i) => (
                      <motion.text
                        key={i} x={s.x} y={s.y} fontSize="14" textAnchor="middle"
                        style={{ userSelect: "none" }}
                        animate={{ opacity: [0.4, 1, 0.4], y: [s.y, s.y - 4, s.y] }}
                        transition={{ duration: 2.5 + i * 0.5, repeat: Infinity }}
                      >⭐</motion.text>
                    ))}
                  </svg>

                  {/* ── Section banners — Duolingo pill style ── */}
                  {banners.map((b) => {
                    const isActive = cur >= b.from;
                    return (
                      <div key={b.num} style={{ position: 'absolute', left: '50%', top: b.y, transform: 'translateX(-50%)', width: 240, zIndex: 5 }}>
                        <div className={`rounded-2xl px-5 py-3 text-center border-2 shadow-lg ${
                          isActive
                            ? "bg-[#22C55E] border-[#16a34a] shadow-green-300/50"
                            : "bg-white/40 border-white/60 backdrop-blur-sm"
                        }`}>
                          <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-0.5 ${
                            isActive ? "text-white/70" : "text-slate-400"
                          }`}>
                            Section {b.num}
                          </p>
                          <p className={`text-sm font-black ${isActive ? "text-white" : "text-slate-500"}`}>
                            {b.label}
                          </p>
                          <p className={`text-[9px] font-medium mt-0.5 ${isActive ? "text-white/60" : "text-slate-400"}`}>
                            {b.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {/* ── Level nodes ── */}
                  {LEVELS.map((levelObj, i) => {
                    const lvl        = levelObj.id;
                    const pos        = nodePos[i];
                    const isUnlocked = cur >= lvl;
                    const isCurrent  = cur === lvl;
                    const isDone     = cur > lvl;
                    const nodeIcon   = nodeTypes[i];

                    return (
                      <motion.div
                        key={lvl}
                        initial={{ opacity: 0, scale: 0.4, y: 10 }}
                        whileInView={{ opacity: 1, scale: 1, y: 0 }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{ delay: i * 0.04, type: "spring", stiffness: 360, damping: 26 }}
                        style={{ position: 'absolute', left: pos.x, top: pos.y, transform: 'translate(-50%, -50%)', zIndex: 10 }}
                      >
                        {/* Pulse ring — current only */}
                        {isCurrent && (
                          <>
                            <motion.div
                              className="absolute rounded-full bg-white/40"
                              style={{ inset: -16 }}
                              animate={{ scale: [1, 1.7], opacity: [0.7, 0] }}
                              transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                            />
                            <motion.div
                              className="absolute rounded-full bg-white/30"
                              style={{ inset: -8 }}
                              animate={{ scale: [1, 1.5], opacity: [0.8, 0] }}
                              transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut", delay: 0.4 }}
                            />
                          </>
                        )}

                        {/* "START" or "Kamu di sini" chip */}
                        {isCurrent && (
                          <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                            className="absolute -top-10 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap"
                          >
                            <span className="flex items-center gap-1 bg-white text-[#22C55E] text-[9px] font-black px-3 py-1.5 rounded-full shadow-lg border border-[#22C55E]/20">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse inline-block" />
                              Kamu di sini
                            </span>
                          </motion.div>
                        )}

                        {/* Main node */}
                        <motion.button
                          whileHover={isUnlocked ? { scale: 1.14, y: -6 } : {}}
                          whileTap={isUnlocked ? { scale: 0.92 } : {}}
                          onClick={() => setSelectedLevel(levelObj)}
                          disabled={!isUnlocked}
                          className={`relative z-10 flex items-center justify-center rounded-full transition-all duration-150 ${
                            isCurrent
                              ? "w-[76px] h-[76px] bg-[#22C55E]"
                              : isDone
                              ? "w-[68px] h-[68px] bg-[#22C55E]"
                              : "w-[64px] h-[64px] bg-white/60 backdrop-blur-sm cursor-default"
                          }`}
                          style={{
                            boxShadow: isCurrent
                              ? "0 8px 24px rgba(34,197,94,0.5), 0 0 0 5px rgba(255,255,255,0.9), 0 0 0 8px rgba(34,197,94,0.25)"
                              : isDone
                              ? "0 6px 18px rgba(34,197,94,0.35), 0 0 0 4px rgba(255,255,255,0.9)"
                              : "0 4px 14px rgba(0,0,0,0.15), 0 0 0 4px rgba(255,255,255,0.6)",
                          }}
                        >
                          {isDone ? (
                            <Check className="w-8 h-8 text-white stroke-[3]" />
                          ) : isUnlocked ? (
                            <span className={`leading-none ${isCurrent ? "text-[32px]" : "text-[28px]"}`}>{nodeIcon}</span>
                          ) : (
                            <Lock className="w-5 h-5 text-slate-400" />
                          )}
                        </motion.button>

                        {/* Level name label */}
                        <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-2.5 text-center pointer-events-none whitespace-nowrap`}>
                          <p className={`text-[10px] font-black leading-none px-2 py-0.5 rounded-full ${
                            isCurrent
                              ? "bg-white text-[#22C55E] shadow-sm"
                              : isDone
                              ? "bg-white/60 text-[#166534]"
                              : "bg-white/40 text-slate-500"
                          }`}>
                            {levelObj.name}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              );
            })()}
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
