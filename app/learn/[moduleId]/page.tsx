"use client";

import { useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, CheckCircle2, Play, Check,
  Clock, BookOpen, Lightbulb
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { MODULES, Lesson } from '@/lib/modules';

// Per-module gradient themes
const MODULE_THEMES: Record<string, string> = {
  "01": "from-blue-900 via-blue-800 to-slate-900",
  "02": "from-cyan-900 via-sky-800 to-blue-900",
  "03": "from-amber-800 via-orange-800 to-orange-900",
  "04": "from-teal-800 via-emerald-800 to-teal-900",
  "05": "from-rose-800 via-pink-800 to-rose-900",
  "06": "from-violet-900 via-purple-800 to-violet-900",
  "07": "from-[#1A2E1F] via-emerald-900 to-[#0D1F15]",
  "08": "from-orange-800 via-red-800 to-orange-900",
};

function getTotalDuration(lessons: Lesson[]): string {
  const total = lessons.reduce((acc, l) => {
    const [m, s] = l.duration.split(':').map(Number);
    return acc + m + (s || 0) / 60;
  }, 0);
  if (total < 60) return `${Math.round(total)} mnt`;
  return `${(total / 60).toFixed(1)}j`;
}

export default function ModuleDetailPage() {
  const params     = useParams();
  const router     = useRouter();
  const moduleId   = params.moduleId as string;
  const moduleData = MODULES.find(m => m.id === moduleId);

  const { user, metadata, loading: authLoading } = useAuth();

  const completedLessons: number[] =
    (metadata?.completedLessons as Record<string, number[]>)?.[moduleId] || [];
  const proficiency =
    moduleData && moduleData.totalLessons > 0
      ? Math.round((completedLessons.length / moduleData.totalLessons) * 100)
      : 0;

  useEffect(() => {
    if (!authLoading && !user) router.push("/auth");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!moduleData) router.push('/learn');
  }, [moduleData, router]);

  if (authLoading || !user || !moduleData) return null;

  const gradient  = MODULE_THEMES[moduleId] || MODULE_THEMES["01"];
  const Icon      = moduleData.icon;
  const totalDur  = getTotalDuration(moduleData.lessons);
  // First unfinished lesson — for the "Mulai Pelajaran" CTA
  const firstNext =
    moduleData.lessons.find(l => !completedLessons.includes(l.id)) ||
    moduleData.lessons[0];

  return (
    <div className="min-h-screen bg-[#F7FEFB] pb-24 font-sans">

      {/* ── Back link ── */}
      <div className="px-6 py-3 bg-white border-b border-[#E2F0E8]">
        <Link
          href="/learn"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#4B6B57] hover:text-[#0D1F15] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Kursus
        </Link>
      </div>

      {/* ── Hero Banner ── */}
      <div className={`relative w-full bg-gradient-to-br ${gradient} overflow-hidden`}>
        <div className="absolute inset-0 flex items-end justify-end opacity-[0.06] pointer-events-none p-6">
          <Icon className="w-64 h-64" />
        </div>
        <div className="relative z-10 max-w-[1240px] mx-auto px-6 md:px-10 py-10">
          {/* Chips */}
          <div className="flex gap-2 mb-4">
            {moduleData.status === 'featured' && (
              <span className="bg-white/20 backdrop-blur-sm border border-white/20 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                Unggulan
              </span>
            )}
            <span className="bg-white/20 backdrop-blur-sm border border-white/20 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
              {moduleData.domainKey}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white leading-tight mb-3 max-w-2xl">
            {moduleData.title}
          </h1>
          <p className="text-white/70 text-sm leading-relaxed max-w-xl">
            {moduleData.description}
          </p>
          {/* Meta row */}
          <div className="flex items-center gap-6 mt-6 text-white/80 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span className="font-semibold">Durasi: {totalDur}</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span className="font-semibold">Pelajaran: {moduleData.totalLessons}</span>
            </div>
            {proficiency > 0 && (
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-300" />
                <span className="font-semibold text-green-300">{proficiency}% Selesai</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="max-w-[1240px] mx-auto px-6 md:px-10 py-8">

        {/* Progress row */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex-1">
            <div className="flex justify-between text-xs font-bold text-[#4B6B57] mb-2">
              <span>{completedLessons.length} dari {moduleData.totalLessons} pelajaran selesai</span>
              <span className="text-[#22C55E]">{proficiency}%</span>
            </div>
            <div className="flex gap-1">
              {[...Array(moduleData.totalLessons)].map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    i < completedLessons.length ? 'bg-[#22C55E]' : 'bg-[#E2F0E8]'
                  }`}
                />
              ))}
            </div>
          </div>
          {proficiency < 100 && (
            <Link
              href={`/learn/${moduleId}/${firstNext.id}`}
              className="shrink-0 text-xs font-bold text-[#22C55E] border border-[#22C55E] px-3 py-2 rounded-lg hover:bg-[#DCFCE7] transition-colors whitespace-nowrap"
            >
              Selesaikan Kursus
            </Link>
          )}
        </div>

        {/* ── Lesson List ── */}
        <h2 className="text-xl font-black text-[#0D1F15] mb-4">Pelajaran Kursus</h2>

        <div className="border border-[#E2F0E8] rounded-2xl overflow-hidden bg-white shadow-sm">

          {/* Module block header */}
          <div className="flex items-center gap-4 px-5 py-4 bg-[#F7FEFB] border-b border-[#E2F0E8]">
            <div className="w-9 h-9 rounded-full bg-[#22C55E] text-white flex items-center justify-center font-black text-sm shrink-0">
              {moduleId}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-black text-[#0D1F15] text-sm leading-tight">{moduleData.title}</h3>
              <p className="text-[#4B6B57] text-xs mt-0.5">{moduleData.description}</p>
            </div>
            <div className="text-right text-xs text-[#4B6B57] font-semibold shrink-0">
              <div>{totalDur}</div>
              <div>{moduleData.totalLessons} pelajaran</div>
            </div>
          </div>

          {/* Lesson rows — each links to the full lesson page */}
          <div className="divide-y divide-[#E2F0E8]">
            {moduleData.lessons.map((lesson, i) => {
              const isCompleted = completedLessons.includes(lesson.id);
              return (
                <div
                  key={lesson.id}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-[#F7FEFB] transition-colors"
                >
                  {/* Number / check */}
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                    isCompleted ? 'bg-[#22C55E] text-white' : 'bg-[#E2F0E8] text-[#4B6B57]'
                  }`}>
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : i + 1}
                  </div>

                  {/* Title + duration */}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold leading-tight truncate ${
                      isCompleted ? 'text-[#4B6B57]' : 'text-[#0D1F15]'
                    }`}>
                      {lesson.title}
                    </p>
                    <p className="text-[11px] text-[#9DBDAA] mt-0.5 font-medium">{lesson.duration}</p>
                  </div>

                  {/* Supporting material indicator */}
                  {lesson.content && (
                    <div title="Materi pendukung tersedia" className="w-5 h-5 rounded-full bg-[#DCFCE7] flex items-center justify-center shrink-0">
                      <Lightbulb className="w-3 h-3 text-[#22C55E]" />
                    </div>
                  )}

                  {/* Action — navigate to lesson page */}
                  <Link
                    href={`/learn/${moduleId}/${lesson.id}`}
                    className={`shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      isCompleted
                        ? 'border border-[#E2F0E8] text-[#4B6B57] hover:bg-[#E2F0E8]'
                        : 'bg-[#22C55E] text-white hover:bg-[#16A34A]'
                    }`}
                  >
                    <Play className={`w-3 h-3 ${isCompleted ? 'fill-current' : 'fill-white'}`} />
                    {isCompleted ? 'Tonton Ulang' : 'Mulai'}
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Start / Continue CTA */}
          <div className="px-5 py-4 border-t border-[#E2F0E8]">
            <Link
              href={`/learn/${moduleId}/${firstNext.id}`}
              className="w-full flex items-center justify-center gap-2 border border-[#22C55E] text-[#22C55E] font-bold py-3 rounded-xl text-sm hover:bg-[#DCFCE7] transition-colors active:scale-[0.98]"
            >
              <Play className="w-4 h-4 fill-[#22C55E]" />
              {completedLessons.length === 0
                ? 'Mulai Pelajaran'
                : proficiency === 100
                ? 'Tonton Ulang'
                : 'Lanjutkan Pelajaran'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
