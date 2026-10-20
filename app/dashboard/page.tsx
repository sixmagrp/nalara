"use client";

import { useState, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import {
  ChevronRight,
  X,
  CheckCircle2,
  Lock,
  Loader2,
  Gem,
} from "lucide-react";
import { Archery, Book, BrainElectricity, FireFlame, Flash, Medal, StatsUpSquare, Trophy as TrophyIcon } from "iconoir-react";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import { MODULES as MODULES_DATA, DOMAIN_KEYS } from "@/lib/modules";
import { LEVELS } from "@/lib/data/levels";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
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
  const { t, lang } = useLanguage();
  const reduceMotion = useReducedMotion();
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
      .filter(topic => typeof proficiencies[topic] === "number")
      .map(topic => ({ topic, proficiency: Math.round(proficiencies[topic] as number) }))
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
      score: `${score}%`,
      val: score,
      color: score === 100 ? "bg-gradient-to-r from-[#15803D] to-[#16A34A]" : "bg-[#15803D]",
      textClass: score === 100 ? "text-[#15803D]" : "text-[#14251A]"
    };
  }), [domainProficiency]);

  const improvementOptions = useMemo(() => {
    const options: any[] = [];
    if (accuracy < 70 && accuracy > 0) {
      options.push({
        title: lang === "id" ? "Perkuat akurasi" : "Improve accuracy",
        desc: lang === "id" ? "Latihan bertahap untuk meningkatkan ketepatan menjawab." : "Practice steadily to improve answer accuracy.",
        icon: Archery,
        tag: lang === "id" ? "Latihan" : "Practice",
        metricLabel: lang === "id" ? "Akurasi latihan" : "Practice accuracy",
        metricValue: `${accuracy}%`,
        iconBg: "bg-amber-100", iconColor: "text-amber-600",
        accent: "border-l-amber-400", progress: accuracy, progressColor: "bg-amber-400",
        href: "/practice"
      });
    }
    if (totalQuestions < 50) {
      options.push({
        title: lang === "id" ? "Tambah latihan" : "Build practice volume",
        desc: lang === "id" ? "Kerjakan lebih banyak soal untuk melatih pengenalan pola." : "Answer more questions to practice pattern recognition.",
        icon: Flash,
        tag: lang === "id" ? "Konsistensi" : "Consistency",
        metricLabel: lang === "id" ? "Soal latihan" : "Practice questions",
        metricValue: `${Math.min(totalQuestions, 50)}/50`,
        iconBg: "bg-[#DCFCE7]", iconColor: "text-[#15803D]",
        accent: "border-l-[#22C55E]", progress: Math.round((totalQuestions / 50) * 100), progressColor: "bg-[#15803D]",
        href: "/practice"
      });
    }
    weakTopics.slice(0, 2).forEach(({ topic, proficiency }) => {
      options.push({
        title: topic,
        desc: lang === "id" ? `Skor penguasaan topik ${proficiency}/100. Latihan lagi untuk memperkuat pemahaman.` : `Topic mastery score ${proficiency}/100. Practice to strengthen your understanding.`,
        icon: BrainElectricity,
        tag: lang === "id" ? "Latihan" : "Practice",
        metricLabel: lang === "id" ? "Skor penguasaan topik" : "Topic mastery score",
        metricValue: `${proficiency}/100`,
        iconBg: "bg-[#DCFCE7]", iconColor: "text-[#16A34A]",
        accent: "border-l-[#16A34A]", progress: proficiency, progressColor: "bg-[#15803D]",
        href: `/practice?topic=${encodeURIComponent(topic)}`
      });
    });
    const weakModules = MODULES_DATA
      .filter(m => typeof domainProficiency[m.domainKey] === "number")
      .map(m => ({ ...m, proficiency: Math.round(domainProficiency[m.domainKey] as number) }))
      .sort((a, b) => a.proficiency - b.proficiency);
    weakModules.slice(0, 2).forEach(m => {
      options.push({
        title: m.title,
        desc: lang === "id" ? "Tinjau kembali materi untuk memperkuat pemahaman." : "Review the material to strengthen your understanding.",
        icon: Book,
        tag: lang === "id" ? "Materi" : "Study",
        metricLabel: lang === "id" ? "Skor penguasaan topik" : "Topic mastery score",
        metricValue: `${m.proficiency}/100`,
        iconBg: "bg-slate-100", iconColor: "text-slate-600",
        accent: "border-l-slate-400", progress: m.proficiency, progressColor: "bg-slate-400",
        href: `/learn/${m.id}`
      });
    });
    if (options.length === 0) {
      options.push({
        title: lang === "id" ? "Pertahankan ritme belajar" : "Keep your learning rhythm",
        desc: lang === "id" ? "Lanjutkan latihan sesuai tujuan belajarmu hari ini." : "Continue practicing at a pace that works for you.",
        icon: Medal,
        tag: lang === "id" ? "Lanjutkan" : "Continue",
        iconBg: "bg-[#DCFCE7]", iconColor: "text-[#15803D]",
        accent: "border-l-[#22C55E]", progress: 100, progressColor: "bg-[#15803D]",
        href: "/practice"
      });
    }
    return options;
  }, [accuracy, totalQuestions, weakTopics, domainProficiency, lang]);

  if (loading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#15803D] animate-spin mb-4" />
        <p className="text-[var(--text-secondary)] font-medium">Memuat dashboard…</p>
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
  const dayNames = lang === "id"
    ? ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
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
    <div className="w-full max-w-[1280px] mx-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10 space-y-7 sm:space-y-9 text-[var(--text-primary)]">
      <style jsx global>{`
        @keyframes dashFadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .dash-fade-up {
          opacity: 0;
          animation: dashFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .dash-fade-up { opacity: 1; animation: none; }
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
      <section className="space-y-6">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5 rounded-3xl border border-[var(--border)] bg-white p-5 sm:p-6 lg:p-8 shadow-card">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <Link
              href="/profile"
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-[var(--border)] overflow-hidden shrink-0 relative bg-[var(--brand-100)] cursor-pointer hover:scale-[1.03] active:scale-[0.98] transition-transform block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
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
                <div className="w-full h-full flex items-center justify-center text-[var(--brand-800)] font-bold text-2xl">
                   {(displayName || "S").charAt(0).toUpperCase()}
                 </div>
               )}
            </Link>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold tracking-[0.12em] text-[var(--brand-800)] uppercase mb-1">{t('profile.scholarLevel')} {level}</p>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight [overflow-wrap:anywhere]">
                {t('dashboard.welcomeBack')}, {displayName}!
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start xl:self-auto shrink-0">
              <div className="flex items-center gap-1.5 bg-[var(--reward-50)] border border-amber-200 rounded-full px-3.5 py-2 text-[var(--reward-700)]">
                 <FireFlame className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                 <span className="font-bold text-xs whitespace-nowrap">{streak} {t('common.streak')}</span>
              </div>
          </div>
        </div>
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-[var(--text-secondary)]">{t('dashboard.quickActions')}</h2>
          <QuickActionsSection />
        </div>
      </section>

      {/* ── Daily Briefing & Core Stats ── */}
      <section className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-5 min-w-0">
        <Card className="min-w-0 lg:col-span-1 p-5 sm:p-6 bg-white border border-[var(--border)] shadow-card relative flex flex-col justify-between gap-6 rounded-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${isDailyGoalMet ? 'bg-[var(--reward-50)]' : 'bg-[var(--brand-50)]'}`}>
                {isDailyGoalMet ? <FireFlame className="w-5 h-5 text-[var(--reward-700)]" strokeWidth={1.8} aria-hidden="true" /> : <Flash className="w-5 h-5 text-[var(--brand-800)]" strokeWidth={1.8} aria-hidden="true" />}
              </div>
              <div>
                <h4 className="text-base font-bold text-[var(--text-primary)]">{isDailyGoalMet ? (lang === "id" ? "Target tercapai" : "Goal reached") : (lang === "id" ? "Target harian" : "Daily goal")}</h4>
                <p className="text-[var(--text-secondary)] text-xs font-medium mt-0.5">
                  {isDailyGoalMet
                    ? (lang === "id" ? "Target 10 soal selesai" : "10-question target complete")
                    : (lang === "id" ? `Sisa ${10 - Math.min(10, dailyDone)} soal` : `${10 - Math.min(10, dailyDone)} questions remaining`)}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1.5 bg-[var(--brand-50)] text-[var(--brand-800)] rounded-full">
              {Math.min(10, dailyDone)}/10
            </span>
          </div>
          {/* Weekly Streak Calendar */}
          <div className="mt-auto bg-[var(--surface-subtle)] rounded-xl p-3 border border-[var(--border)] w-full min-w-0 overflow-hidden" aria-label="Aktivitas target harian selama tujuh hari terakhir">
            <div className="grid grid-cols-7 justify-items-center items-end gap-1 w-full">
              {past7Days.map((day, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1 sm:gap-2">
                  <span className={`text-[10px] font-semibold uppercase tracking-wide ${day.isToday ? 'text-[var(--brand-800)]' : 'text-[var(--text-secondary)]'}`}>
                    {day.dayName.slice(0, 2)}
                  </span>
                  <motion.div
                    initial={reduceMotion ? false : { scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={reduceMotion ? { duration: 0 } : { delay: 0.2 + idx * 0.06, type: 'spring', stiffness: 300, damping: 18 }}
                    className={`w-6 h-6 md:w-7 md:h-7 lg:w-5 lg:h-5 xl:w-6 xl:h-6 rounded-full flex items-center justify-center shrink-0
                      ${day.isMet
                        ? 'bg-gradient-to-tr from-orange-400 to-red-500 shadow-[0_0_12px_rgba(249,115,22,0.4)]'
                        : day.isToday
                          ? 'bg-white border-2 border-emerald-300 border-dashed'
                          : 'bg-white border border-slate-200'
                      }`}
                  >
                    {day.isMet ? <FireFlame className="w-3 h-3 text-white" strokeWidth={1.8} aria-hidden="true" /> : null}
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
              <Card className={`p-5 sm:p-6 border transition-all rounded-2xl ${isDone ? "border-[var(--brand-200)] bg-[var(--brand-50)]" : "border-amber-200 bg-[var(--reward-50)] hover:border-amber-400 hover:shadow-raised"}`}>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isDone ? "bg-[#DCFCE7] text-[var(--brand-800)]" : "bg-amber-100 text-[var(--reward-700)]"}`}>
                      {isDone ? <CheckCircle2 className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" /> : <FireFlame className="w-7 h-7" strokeWidth={1.8} aria-hidden="true" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[var(--text-primary)] text-sm">{lang === "id" ? "Tantangan Harian" : "Daily Challenge"}</span>
                        <span className="text-[10px] font-black px-2 py-0.5 bg-[var(--reward-700)] text-white rounded-full">2× Gems</span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                      {isDone
                        ? <span className="inline-flex items-center gap-1">{lang === "id" ? `Selesai! Skor ${dc.score}/5 · +${dc.gems || 0}` : `Completed! Score ${dc.score}/5 · +${dc.gems || 0}`} <Gem className="w-3.5 h-3.5 text-[var(--info-700)]" aria-hidden="true" /></span>
                        : (lang === "id" ? "5 soal · Reset tiap tengah malam WIB" : "5 questions · Resets at midnight WIB")}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className={`w-5 h-5 shrink-0 ${isDone ? "text-[#15803D]" : "text-amber-500"} group-hover:translate-x-1 transition-transform`} />
                </div>
              </Card>
            </Link>
          );
        })()}

        <div className="min-w-0 lg:col-span-4 grid grid-cols-2 xl:grid-cols-4 gap-3">
          {([
            {
              label: lang === "id" ? "Poin" : "Points", value: points.toLocaleString(), icon: TrophyIcon,
              soft: "bg-[var(--reward-50)]", tone: "text-[var(--reward-700)]",
            },
            {
              label: lang === "id" ? "Soal dijawab" : "Questions answered", value: totalQuestions.toLocaleString(), icon: StatsUpSquare,
              soft: "bg-[var(--brand-50)]", tone: "text-[var(--brand-800)]",
            },
            {
              label: lang === "id" ? "Akurasi" : "Accuracy", value: `${accuracy}%`, icon: Archery,
              soft: "bg-[var(--info-50)]", tone: "text-[var(--info-700)]",
            },
            {
              label: "Level", value: level, icon: Medal,
              soft: "bg-[var(--neutral-100)]", tone: "text-[var(--neutral-700)]",
            },
          ] as const).map(({ label, value, icon: Icon, soft, tone }, i) => (
            <motion.div
              key={label}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.35, delay: 0.08 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              className="bg-white border border-[var(--border)] rounded-2xl p-4 sm:p-5 flex flex-col gap-3 cursor-default select-none transition-shadow hover:shadow-raised"
            >
              <div className={`w-9 h-9 rounded-lg ${soft} flex items-center justify-center`}>
                <Icon className={`w-[18px] h-[18px] ${tone}`} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xl font-bold text-[var(--text-primary)] leading-none mb-1 tabular-nums">{value}</p>
                <p className="text-xs font-semibold text-[var(--text-secondary)]">{label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Recommendations ── */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {t('dashboard.improvementOptions')}
            </h3>
            <span className="px-2.5 py-1 bg-[var(--brand-100)] text-[var(--brand-800)] text-xs font-semibold rounded-full">{t('dashboard.aiRecommended')}</span>
          </div>
          <Link href="/mastery" className="text-sm font-semibold text-[var(--brand-800)] hover:underline flex items-center gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            {t('dashboard.fullReport')} <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-3 sm:gap-4">
          {improvementOptions.map((opt, i) => (
            <Link
              href={opt.href}
              key={i}
              className="group relative min-w-0 rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-raised active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] motion-reduce:transform-none motion-reduce:transition-none"
            >
              <div className={`absolute inset-x-0 top-0 h-1 rounded-t-2xl ${opt.progressColor}`} aria-hidden="true" />
              <div className="flex min-w-0 items-start gap-3">
                <div className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${opt.iconBg}`}>
                  <opt.icon className={`h-5 w-5 ${opt.iconColor}`} strokeWidth={1.8} aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${opt.iconBg} ${opt.iconColor}`}>
                    {opt.tag}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--neutral-400)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--brand-800)]" aria-hidden="true" />
                  </div>
                  <h4 className="text-base font-bold leading-snug text-[var(--text-primary)]">{opt.title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-2">{opt.desc}</p>
                </div>
              </div>

              {opt.metricLabel && (
                <div className="mt-4 rounded-xl bg-[var(--surface-subtle)] px-3 py-2.5">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">{opt.metricLabel}</span>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-[var(--text-primary)]">{opt.metricValue}</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${opt.metricLabel}: ${opt.metricValue}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.max(0, Math.min(100, opt.progress))}
                    className="h-2 overflow-hidden rounded-full bg-[var(--neutral-200)]"
                  >
                      <div
                        className={`h-full rounded-full transition-[width] duration-500 ease-out ${opt.progressColor} motion-reduce:transition-none`}
                        style={{ width: `${Math.max(0, Math.min(100, opt.progress))}%` }}
                      />
                  </div>
                </div>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* ── Analytics Grid ── */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 dash-fade-up" style={{ animationDelay: '0.16s' }}>
        {/* Accuracy Trend */}
        <Card className="p-5 sm:p-7 bg-white border border-[var(--border)] rounded-2xl shadow-card">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">{t('dashboard.accuracyTrend')}</h3>
              <p className="text-sm text-[var(--text-secondary)]">{t('dashboard.historyOfPrecision')}</p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-bold text-[var(--brand-800)] tabular-nums">{weekAvgAccuracy}%</span>
              <p className="text-xs font-semibold text-[var(--text-secondary)] mt-1">
                {t('dashboard.averageAcc')}
                {activeDaysThisWeek.length > 0 && (
                  <span className="text-[var(--text-secondary)] normal-case font-medium ml-1">
                    ({activeDaysThisWeek.length} {lang === "id" ? "hari aktif" : "active days"})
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
                            initial={reduceMotion ? false : { height: 0 }}
                            animate={{ height: `${normalizedPct}%` }}
                            transition={reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            className={`w-full rounded-t-xl relative cursor-pointer ${
                              isToday
                                ? "bg-[#15803D] shadow-lg shadow-green-100"
                                : "bg-[#DCFCE7] hover:bg-[#15803D]/40"
                            }`}
                          >
                            {/* Tooltip */}
                            <div className="absolute -top-11 left-1/2 -translate-x-1/2 bg-slate-950 text-white text-[10px] px-2.5 py-1.5 rounded-lg font-bold opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap z-20 shadow-xl border border-white/10">
                              {day.acc}% · {day.total} soal
                            </div>
                          </motion.div>
                        )}
                      </div>
                      <span className={`text-xs font-semibold transition-colors ${isToday ? "text-[var(--brand-800)]" : "text-[var(--text-secondary)]"}`}>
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
        <Card className="p-5 sm:p-7 bg-white border border-[var(--border)] rounded-2xl shadow-card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">{lang === "id" ? "Progres Modul" : "Module progress"}</h3>
            <Link href="/learn" className="text-sm font-semibold text-[var(--brand-800)] hover:underline flex items-center gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              {lang === "id" ? "Semua Modul" : "All modules"} <ChevronRight className="w-3 h-3" />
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
                    <span className="text-sm font-bold text-slate-700 group-hover:text-[#15803D] transition-colors truncate max-w-[200px]">
                      {mod.title}
                    </span>
                    <span className={`text-[10px] font-black shrink-0 ml-2 ${isComplete ? "text-[#15803D]" : "text-slate-400"}`}>
                      {done}/{total}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={reduceMotion ? false : { width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={reduceMotion ? { duration: 0 } : { duration: 0.45, delay: 0.03 * parseInt(mod.id) }}
                      className={`h-full rounded-full ${isComplete ? "bg-[#15803D]" : pct > 0 ? "bg-amber-400" : "bg-slate-200"}`}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>

        {/* Domain Proficiency */}
        <Card className="p-5 sm:p-7 shadow-card bg-[var(--surface-subtle)] border border-[var(--border)] rounded-2xl">
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] mb-7">
            {lang === "id" ? "Kemampuan per Domain" : "Domain proficiency"}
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
        <div className="fixed inset-0 z-[100] bg-[#14251A]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div role="dialog" aria-modal="true" aria-labelledby="dashboard-level-title" className="bg-white border border-[var(--border)] rounded-2xl w-full max-w-md overflow-hidden shadow-float animate-in zoom-in-95 duration-200 relative">
            <button
              onClick={() => setSelectedLevel(null)}
              aria-label={lang === "id" ? "Tutup detail level" : "Close level details"}
              className="absolute top-4 right-4 w-10 h-10 bg-[var(--neutral-100)] rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--neutral-200)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-4 mb-7 pr-10">
                <div className="w-16 h-16 bg-[var(--brand-100)] rounded-2xl flex items-center justify-center text-4xl">
                  {selectedLevel.icon}
                </div>
                <div>
                  <span className="text-[#15803D] font-bold text-xs mb-1 block">
                    {lang === "id" ? "Level" : "Level"} {selectedLevel.id}
                  </span>
                  <h3 id="dashboard-level-title" className="text-2xl font-bold text-[var(--text-primary)]">{selectedLevel.name}</h3>
                </div>
              </div>

              <div className="space-y-3 mb-7">
                <div className="p-4 bg-[var(--surface-subtle)] rounded-xl border border-[var(--border)]">
                  <div className="flex items-center gap-3 mb-2">
                    <Lock className="w-4 h-4 text-[var(--text-secondary)]" />
                    <h4 className="font-semibold text-[var(--text-primary)] text-sm">{lang === "id" ? "Prasyarat" : "Prerequisites"}</h4>
                  </div>
                  <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{selectedLevel.prerequisites}</p>
                </div>
                <div className="p-4 bg-[var(--brand-50)] rounded-xl border border-[var(--brand-200)]">
                  <div className="flex items-center gap-3 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                    <h4 className="font-semibold text-[var(--text-primary)] text-sm">{lang === "id" ? "Manfaat level" : "Level benefits"}</h4>
                  </div>
                  <p className="text-[var(--brand-800)] text-sm leading-relaxed">{selectedLevel.benefits}</p>
                </div>
              </div>

              <Button onClick={() => setSelectedLevel(null)} className="w-full min-h-12 py-3 rounded-xl text-sm font-semibold bg-[#15803D] hover:bg-[#166534] shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]">
                {lang === "id" ? "Mengerti" : "Got it"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
