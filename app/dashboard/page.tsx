"use client";

import { useState, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import {
  BookOpen,
  Flame,
  Target,
  MessageSquare,
  ChevronRight,
  X,
  Trophy,
  Zap,
  TrendingUp,
  Flag,
  Check,
  CheckCircle2,
  Lock,
  Award,
  Brain,
  Loader2,
} from "lucide-react";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import { MODULES as MODULES_DATA, DOMAIN_KEYS } from "@/lib/modules";
import { LEVELS } from "@/lib/data/levels";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/LanguageContext";
import { InstallBanner } from "@/components/InstallBanner";
import VideoSection from "@/components/features/dashboard/VideoSection";
import QuickActionsSection from "@/components/features/dashboard/QuickActionsSection";
import WelcomePopup from "@/components/WelcomePopup";

// LEVELS imported from @/lib/data/levels

// VideoSection and QuickActionsSection extracted to components/features/dashboard/




// MODULES_LIST derived from DOMAIN_KEYS (imported above)

export default function DashboardPage() {
  const { user, metadata, loading } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  const [selectedLevel, setSelectedLevel] = useState<any>(null);
  const [showWelcomePopup, setShowWelcomePopup] = useState(() => {
    // Check if popup was dismissed today
    if (typeof window !== 'undefined') {
      const dismissedDate = localStorage.getItem("welcome_popup_dismissed_date");
      const today = new Date().toDateString();
      if (dismissedDate === today || sessionStorage.getItem("welcome_popup_dismissed")) {
        return false;
      }
    }
    return true;
  });
  const userProfile = metadata;
  useEffect(() => {
    if (!loading && !user) router.push("/auth");
  }, [user, loading, router]);

  const weakTopics = useMemo(() => {
    if (!userProfile) return [];
    const proficiencies: any = userProfile.domainProficiency || {};
    return DOMAIN_KEYS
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
      <style jsx global>{`
        @keyframes dashFadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .dash-fade-up {
          opacity: 0;
          animation: dashFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>
      {/* Welcome Popup */}
      {showWelcomePopup && (
        <WelcomePopup
          isDailyChallengePending={dailyDone === 0}
          duelInviteCount={0}
          streakDaysLeft={streak > 0 ? 1 : 0}
          onDismiss={() => setShowWelcomePopup(false)}
        />
      )}

      <InstallBanner />

      {/* ── Hero & Quick Actions ── */}
      <section className="space-y-8 dash-fade-up">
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
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 dash-fade-up" style={{ animationDelay: '0.08s' }}>
        <Card className="lg:col-span-1 p-5 sm:p-6 bg-white border border-[#E2F0E8] shadow-sm relative flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${isDailyGoalMet ? 'bg-orange-50' : 'bg-emerald-50'}`}>
                {isDailyGoalMet ? <Flame className="w-5 h-5 text-orange-500" /> : <Zap className="w-5 h-5 text-emerald-600" />}
              </div>
              <div>
                <h4 className="text-base font-black text-slate-900">{isDailyGoalMet ? "Goal Completed!" : "Daily Goal"}</h4>
                <p className="text-slate-400 text-[11px] font-bold tracking-wider uppercase mt-0.5">
                  {isDailyGoalMet ? "Streak Extended" : `${10 - Math.min(10, dailyDone)} Questions Left`}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-black tracking-widest px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full">
              {Math.min(10, dailyDone)}/10
            </span>
          </div>
          {/* Weekly Streak Calendar */}
          <div className="mt-auto bg-slate-50 rounded-xl p-3 border border-slate-100 w-full">
            <div className="flex justify-center items-end gap-1.5 md:gap-3 lg:gap-1 xl:gap-2 w-full">
              {past7Days.map((day, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1 sm:gap-2">
                  <span className={`text-[8px] font-bold uppercase tracking-wider ${day.isToday ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {day.dayName.slice(0, 2)}
                  </span>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2 + idx * 0.06, type: 'spring', stiffness: 300, damping: 18 }}
                    className={`w-6 h-6 md:w-7 md:h-7 lg:w-5 lg:h-5 xl:w-6 xl:h-6 rounded-full flex items-center justify-center shrink-0
                      ${day.isMet
                        ? 'bg-gradient-to-tr from-orange-400 to-red-500 shadow-[0_0_12px_rgba(249,115,22,0.4)]'
                        : day.isToday
                          ? 'bg-white border-2 border-emerald-300 border-dashed'
                          : 'bg-white border border-slate-200'
                      }`}
                  >
                    {day.isMet ? <Flame className="w-3 h-3 text-white" /> : null}
                  </motion.div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Daily Challenge entry */}
        {(() => {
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

        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {([
            {
              label: "Points", value: points.toLocaleString(), icon: Trophy,
              soft: "bg-amber-50", tone: "text-amber-600",
            },
            {
              label: "Solved", value: totalQuestions.toLocaleString(), icon: TrendingUp,
              soft: "bg-emerald-50", tone: "text-emerald-600",
            },
            {
              label: "Accuracy", value: `${accuracy}%`, icon: Target,
              soft: "bg-teal-50", tone: "text-teal-600",
            },
            {
              label: "Level", value: level, icon: Award,
              soft: "bg-violet-50", tone: "text-violet-600",
            },
          ] as const).map(({ label, value, icon: Icon, soft, tone }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -3 }}
              className="bg-white border border-[#E2F0E8] rounded-xl p-4 flex flex-col gap-3 cursor-default select-none transition-shadow hover:shadow-md"
            >
              <div className={`w-9 h-9 rounded-lg ${soft} flex items-center justify-center`}>
                <Icon className={`w-4.5 h-4.5 w-[18px] h-[18px] ${tone}`} />
              </div>
              <div>
                <p className="text-xl font-black text-slate-900 leading-none mb-1">{value}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Recommendations ── */}
      <section className="space-y-6 dash-fade-up" style={{ animationDelay: '0.16s' }}>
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
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 dash-fade-up" style={{ animationDelay: '0.24s' }}>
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
