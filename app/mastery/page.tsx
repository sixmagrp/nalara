"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { 
  Trophy, 
  Flame, 
  Award, 
  X, 
  Loader2, 
  Target, 
  BookOpen, 
  Zap, 
  Brain, 
  TrendingUp,
  Sparkles,
  Clock, 
  CheckCircle2, 
  MessageSquare, 
  Flag, 
  Lock, 
  ChevronRight,
  BarChart3,
  Dna,
  Atom
} from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { MODULES as MODULES_DATA } from "@/lib/modules";
import DomainRadarChart from "@/components/DomainRadarChart";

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

const STARS = [...Array(40)].map((_, i) => ({
  id: i,
  top: `${(i * 17) % 100}%`,
  left: `${(i * 23) % 100}%`,
  width: `${(i % 3) + 1}px`,
  height: `${(i % 3) + 1}px`,
  opacity: ((i % 7) * 0.1) + 0.3,
  animationDelay: `${((i % 5) * 0.5) + 2}s`
}));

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

function getGlobalPercentile(points: number): string {
  if (points > 50000) return "Top 1%";
  if (points > 25000) return "Top 3%";
  if (points > 10000) return "Top 8%";
  if (points > 5000) return "Top 15%";
  if (points > 2500) return "Top 25%";
  if (points > 1000) return "Top 40%";
  return "Top 60%";
}

export default function MasteryPage() {
  const { user, metadata, loading: authLoading } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  const [selectedLevel, setSelectedLevel] = useState<any>(null);
  const [timeRange, setTimeRange] = useState<'7D' | '14D'>('14D');

  const userProfile = metadata;

  useEffect(() => {
    if (!authLoading && !user) router.push("/auth");
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#22C55E] animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Calibrating Analytics...</p>
      </div>
    );
  }

  const displayName = user.displayName || user.email?.split('@')[0] || "Scholar";
  const points = userProfile?.totalPoints || 0;
  const percentile = getGlobalPercentile(points);
  const accuracy = Math.round(userProfile?.accuracy || 0);
  const domainProficiency = userProfile?.domainProficiency || {};
  
  // Topic Analysis
  const sortedTopics = MODULES_LIST
    .map(name => ({ name, val: Math.round(domainProficiency[name] || 0) }))
    .sort((a, b) => b.val - a.val);

  const primaryDomain = sortedTopics[0]?.val > 0 ? sortedTopics[0] : { name: "Analyzing...", val: 0 };
  const weakTopics = [...sortedTopics].filter(t => t.val < 100).sort((a,b) => a.val - b.val).slice(0, 3);
  const masteredTopics = sortedTopics.filter(t => t.val === 100);

  // Extended History (dynamic range)
  const rangeDays = timeRange === '7D' ? 7 : 14;
  const historyData = [...Array(rangeDays)].map((_, i) => {
    const d = new Date();
    const wib = new Date(d.getTime() + (7 * 60 * 60 * 1000));
    wib.setUTCDate(wib.getUTCDate() - (rangeDays - 1 - i));
    const key = wib.toISOString().split('T')[0];
    const stats = (userProfile?.preferences?.dailyStats || {})[key] || { correct: 0, total: 0 };
    const acc = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return { dayName: dayNames[wib.getUTCDay()], acc, key, total: stats.total };
  });

  return (
    <div className="w-full max-w-[1240px] mx-auto px-6 py-10 md:px-10 lg:py-14 space-y-10 pb-20">
      
      <section className="mb-10 lg:mb-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl"
        >
          <p className="text-xs font-black tracking-[0.2em] text-[#22C55E] uppercase mb-2">Scholar Analytics</p>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-tight">
            Knowledge {t('common.mastery')}
          </h1>
          <p className="text-slate-500 font-medium mt-3 max-w-md leading-relaxed">
            A deep-dive into your UTBK SNBT readiness, proficiency mapping, and global standing.
          </p>
        </motion.div>
      </section>

      {/* ── Key Stats ── */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

        <Card className="p-5 sm:p-8 bg-gradient-to-br from-[#1A2E1F] to-[#0D1F15] text-white border-none shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Trophy className="w-24 h-24" />
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between gap-6">
            <div>
              <p className="text-green-300 text-[10px] font-black uppercase tracking-widest">Global Percentile</p>
              <h4 className="text-4xl font-black mt-1">{percentile}</h4>
            </div>
            <div className="pt-4 border-t border-white/10">
              <p className="text-white/60 text-xs font-medium italic">
                You are outperforming {100 - parseInt(percentile.match(/\d+/)?.[0] || "50")}% of scholars worldwide.
              </p>
            </div>
          </div>
        </Card>
      </section>

      {/* ── Domain Radar Chart ── */}
      <section>
        <div className="mb-4">
          <p className="text-xs font-black tracking-[0.2em] text-[#22C55E] uppercase mb-1">Ability Shape</p>
          <h2 className="text-xl font-black text-slate-900">Domain Proficiency Radar</h2>
        </div>
        <Card className="p-6 flex flex-col md:flex-row items-center gap-8">
          <DomainRadarChart domainProficiency={domainProficiency} />
          <div className="flex-1 space-y-3">
            <p className="text-sm font-bold text-slate-500 leading-relaxed">
              Radar ini menunjukkan <strong className="text-slate-800">&quot;shape&quot; kemampuan UTBK</strong> kamu di 8 domain.
              Idealnya berbentuk simetris — area yang mengempis adalah fokus latihan berikutnya.
            </p>
            <div className="space-y-2">
              {[...MODULES_LIST]
                .map(name => ({ name, val: Math.round(domainProficiency[name] || 0) }))
                .sort((a, b) => b.val - a.val)
                .map(({ name, val }) => (
                  <div key={name}>
                    <div className="flex justify-between items-center mb-0.5">
                      <span className="text-xs font-bold text-slate-600 truncate max-w-[160px]">{name}</span>
                      <span className="text-xs font-black text-slate-800">{val}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${val}%` }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className={`h-full rounded-full ${val >= 70 ? "bg-[#22C55E]" : val >= 35 ? "bg-amber-400" : "bg-red-400"}`}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </Card>
      </section>

      {/* ── Core Insight Row ── */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Primary Domain", value: primaryDomain.name, sub: `${primaryDomain.val}% Mastery`, icon: Brain, iconBg: "bg-[#DCFCE7]", iconColor: "text-[#22C55E]" },
          { label: "Stability", value: `${accuracy}%`, sub: "Accuracy Index", icon: ShieldCheck, iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
          { label: "Focus Areas", value: weakTopics.length, sub: "Topics < 80%", icon: Target, iconBg: "bg-rose-50", iconColor: "text-rose-600" },
          { label: "Mastered", value: masteredTopics.length, sub: "100% Proficiency", icon: Award, iconBg: "bg-amber-50", iconColor: "text-amber-600" },
        ].map((stat, i) => (
          <Card key={i} className="p-5 border-slate-100 hover:border-[#22C55E]/40 transition-all hover:shadow-md">
            <div className="flex items-start justify-between">
              <div className={`w-10 h-10 rounded-xl ${stat.iconBg} flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </div>
            <div className="mt-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <h4 className="text-lg font-black text-slate-900 mt-0.5 truncate">{stat.value}</h4>
              <p className="text-xs font-bold text-slate-500 mt-1">{stat.sub}</p>
            </div>
          </Card>
        ))}
      </section>

      {/* ── Extended Accuracy History ── */}
      <Card className="p-5 sm:p-8 border-slate-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-10">
          <div>
            <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
              Accuracy Trajectory <Sparkles className="w-4 h-4 text-amber-400" />
            </h3>
            <p className="text-sm font-medium text-slate-500 mt-1">Consistency analysis over the last {timeRange === '7D' ? '7' : '14'} sessions</p>
          </div>
          <div className="flex items-center gap-4 bg-slate-50 p-1.5 rounded-xl border border-slate-100">
            {['7D', '14D'].map(t => (
              <button 
                key={t} 
                onClick={() => setTimeRange(t as '7D' | '14D')}
                className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${t === timeRange ? 'bg-white shadow-sm text-[#22C55E]' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="h-48 flex items-end justify-between gap-1.5 sm:gap-3 px-1">
          {historyData.map((day, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
              <div className="relative w-full h-full flex items-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${day.acc || (day.total > 0 ? 4 : 0)}%` }}
                  className={`w-full rounded-t-lg transition-all cursor-pointer ${i === historyData.length - 1 ? "bg-[#22C55E]" : "bg-[#DCFCE7] group-hover:bg-[#bbf7d0]"}`}
                >
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1.5 rounded-lg font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 shadow-xl pointer-events-none">
                    {day.acc}% ({day.total} Qs)
                  </div>
                </motion.div>
              </div>
              <span className={`text-[9px] font-black ${i === historyData.length -1 ? "text-[#22C55E]" : "text-slate-300"}`}>
                {day.dayName}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* ── Comprehensive Mastery Grid ── */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-black text-slate-900">{t('mastery.performanceByDomain')}</h3>
            <p className="text-sm font-medium text-slate-500">Exhaustive mapping of your intellectual territory</p>
          </div>
          <div className="flex gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1.5 rounded-full">
               All 8 SNBT Subtests Active
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {sortedTopics.map((topic, i) => (
            <motion.div
              key={topic.name}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className={`p-5 h-full flex flex-col justify-between hover:shadow-xl transition-shadow cursor-default border-slate-100 overflow-hidden relative group`}>
                {topic.val === 100 && (
                  <div className="absolute -right-6 -top-6 w-12 h-12 bg-amber-400 rotate-45 flex items-end justify-center pb-1">
                    <Sparkles className="w-3 h-3 text-white" />
                  </div>
                )}
                
                <div className="space-y-3">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{topic.name}</p>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-2xl font-black ${topic.val === 100 ? 'text-[#22C55E]' : 'text-slate-900'}`}>{topic.val}%</span>
                    <span className="text-[10px] font-bold text-slate-400">{t('common.mastery')}</span>
                  </div>
                </div>

                <div className="mt-6 space-y-2">
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${topic.val}%` }}
                      className={`h-full rounded-full ${topic.val === 100 ? 'bg-gradient-to-r from-[#22C55E] to-[#16A34A]' : 'bg-slate-300'}`}
                    />
                  </div>
                  <Link href={`/practice?topic=${encodeURIComponent(topic.name)}`} className="text-[9px] font-black text-[#22C55E] flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {t('common.practice').toUpperCase()} <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Wall of Strength vs Focus Areas ── */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
         {/* Focus Areas */}
         <div className="space-y-4">
            <h4 className="text-sm font-black text-rose-600 uppercase tracking-widest flex items-center gap-2">
              <Target className="w-4 h-4" /> {t('mastery.focusAreas')}
            </h4>
            <div className="space-y-3">
              {weakTopics.length > 0 ? weakTopics.map((topic, i) => (
                <Link key={i} href={`/practice?topic=${encodeURIComponent(topic.name)}`} className="flex items-center justify-between p-4 bg-rose-50 border border-rose-100 rounded-2xl group hover:bg-rose-100 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm">
                      <Zap className="w-4 h-4 text-rose-500" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900">{topic.name}</p>
                      <p className="text-[10px] font-bold text-rose-600 uppercase">Current Mastery: {topic.val}%</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="bg-white hover:bg-rose-600 hover:text-white rounded-xl text-[10px] font-black">
                     {t('common.boost').toUpperCase()}
                  </Button>
                </Link>
              )) : (
                 <p className="text-slate-400 text-sm italic py-4">{t('mastery.noCriticalAreas')}</p>
              )}
            </div>
         </div>

         {/* Strengths */}
         <div className="space-y-4">
            <h4 className="text-sm font-black text-emerald-600 uppercase tracking-widest flex items-center gap-2">
              <Award className="w-4 h-4" /> {t('mastery.wallOfStrength')}
            </h4>
            <div className="space-y-3">
              {masteredTopics.length > 0 ? masteredTopics.map((topic, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm">
                      <Sparkles className="w-4 h-4 text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900">{topic.name}</p>
                       <p className="text-[10px] font-bold text-emerald-600 uppercase">{t('mastery.masteryPerfected')}</p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                </div>
              )) : (
                 <p className="text-slate-400 text-sm italic py-4">{t('mastery.masterADomain')}</p>
              )}
            </div>
         </div>
      </section>

      {/* ── Enhanced Cosmic Voyage ── */}
      <section className="pt-20 pb-20">
        <div className="text-center mb-16">
          <span className="text-[#22C55E] font-black tracking-widest text-[10px] uppercase mb-2 block">{t('mastery.careerProjection')}</span>
          <h2 className="text-4xl font-black tracking-tight text-slate-900">{t('mastery.cosmicVoyage')}</h2>
          <p className="text-slate-500 font-medium mt-2">{t('mastery.milestones')}</p>
        </div>

        <div className="relative max-w-4xl mx-auto px-4">
          <div className="absolute inset-0 rounded-[3.5rem] bg-[#0a0b1e] overflow-hidden shadow-2xl">
            <div className="absolute inset-0 opacity-40">
              {STARS.map((star) => (
                <div 
                  key={star.id} 
                  className="absolute bg-white rounded-full animate-pulse"
                  style={{
                    width: star.width,
                    height: star.height,
                    top: star.top,
                    left: star.left,
                    opacity: star.opacity,
                    animationDelay: star.animationDelay
                  }}
                />
              ))}
            </div>
            <div className="absolute top-20 left-10 w-96 h-96 bg-[#22C55E]/10 rounded-full blur-[120px]" />
            <div className="absolute bottom-40 right-10 w-96 h-96 bg-purple-600/10 rounded-full blur-[150px]" />
          </div>

          <div className="relative z-10 py-24 flex flex-col items-center gap-28">
            {LEVELS.slice(0, (userProfile?.currentLevel || 1) + 2).map((levelObj, i) => {
              const lvl = levelObj.id;
              const isUnlocked = (userProfile?.currentLevel || 1) >= lvl;
              const isCurrent = (userProfile?.currentLevel || 1) === lvl;
              
              return (
                <div key={lvl} className={`relative flex items-center gap-4 sm:gap-16 ${i % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}>
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    onClick={() => setSelectedLevel(levelObj)}
                    className={`w-20 h-20 sm:w-24 sm:h-24 rounded-[2rem] flex items-center justify-center border-4 transition-all duration-700 relative z-10 cursor-pointer ${
                      isUnlocked 
                        ? 'bg-white border-[#22C55E] shadow-[0_0_50px_rgba(34,197,94,0.3)]'
                        : 'bg-slate-900/60 border-slate-700 grayscale'
                    }`}
                  >
                    <span className="text-3xl sm:text-4xl">{levelObj.icon}</span>
                    {isCurrent && (
                      <div className="absolute -top-10 bg-[#22C55E] text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl whitespace-nowrap">
                        {t('mastery.currentStation')}
                      </div>
                    )}
                  </motion.div>
                  
                  <div className={`w-40 sm:w-64 ${i % 2 === 0 ? 'text-left' : 'text-right'}`}>
                    <h4 className={`text-xl sm:text-2xl font-black mb-1 ${isUnlocked ? 'text-white' : 'text-slate-600'}`}>
                      {levelObj.name}
                    </h4>
                    <p className={`text-[10px] sm:text-xs font-bold leading-relaxed ${isUnlocked ? 'text-green-300' : 'text-slate-700'}`}>
                      {isUnlocked ? levelObj.benefits : `${t('mastery.requiresLevel')} ${lvl}`}
                    </p>
                  </div>

                  {i < LEVELS.length - 1 && (
                    <div className={`absolute top-full left-1/2 -translate-x-1/2 w-1 h-32 -z-10 ${
                      (userProfile?.currentLevel || 1) > lvl ? 'bg-gradient-to-b from-[#22C55E] to-[#16A34A] shadow-[0_0_20px_rgba(34,197,94,0.5)]' : 'bg-slate-800'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Level Detail Modal */}
      <AnimatePresence>
        {selectedLevel && (
          <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[3rem] w-full max-w-md overflow-hidden shadow-2xl relative"
            >
              <button 
                onClick={() => setSelectedLevel(null)} 
                 className="absolute top-6 right-6 w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
                title={t('common.close')}
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="p-10">
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-20 h-20 bg-[#DCFCE7] rounded-3xl flex items-center justify-center text-5xl shadow-inner">
                    {selectedLevel.icon}
                  </div>
                  <div>
                    <span className="text-[#22C55E] font-black text-[10px] uppercase tracking-widest mb-1 block">Sector {selectedLevel.id}</span>
                    <h3 className="text-3xl font-black text-slate-900">{selectedLevel.name}</h3>
                  </div>
                </div>
                
                <div className="space-y-4 mb-10">
                  <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3 mb-2">
                       <Lock className="w-4 h-4 text-slate-400" />
                       <h4 className="font-bold text-slate-900 text-[10px] uppercase tracking-wider">Prerequisites</h4>
                    </div>
                    <p className="text-slate-600 text-sm font-medium leading-relaxed">{selectedLevel.prerequisites}</p>
                  </div>
                  <div className="p-5 bg-[#DCFCE7] rounded-2xl border border-[#bbf7d0]">
                    <div className="flex items-center gap-3 mb-2">
                       <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                       <h4 className="font-bold text-[#0D1F15] text-[10px] uppercase tracking-wider">Station Benefits</h4>
                    </div>
                    <p className="text-[#16A34A] text-sm font-medium leading-relaxed">{selectedLevel.benefits}</p>
                  </div>
                </div>
                
                <Button 
                  onClick={() => setSelectedLevel(null)}
                  className="w-full py-6 rounded-2xl text-lg font-black shadow-lg shadow-green-200"
                >
                  Understood
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

function ShieldCheck({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}