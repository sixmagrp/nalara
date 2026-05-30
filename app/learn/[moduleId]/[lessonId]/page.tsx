"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, CheckCircle2, ChevronRight,
  Lightbulb, Menu, ArrowUp, Trophy
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { MODULES } from '@/lib/modules';
import MathRenderer from '@/components/MathRenderer';
import { logActivity } from '@/lib/feed';
import { motion, AnimatePresence } from 'framer-motion';

export default function LessonPage() {
  const params   = useParams();
  const router   = useRouter();
  const moduleId = params.moduleId as string;
  const lessonId = parseInt(params.lessonId as string);

  const moduleData   = MODULES.find(m => m.id === moduleId);
  const lessonIndex  = moduleData?.lessons.findIndex(l => l.id === lessonId) ?? -1;
  const lesson       = moduleData?.lessons[lessonIndex] ?? null;
  const nextLesson   = lessonIndex >= 0 ? moduleData?.lessons[lessonIndex + 1] ?? null : null;
  const prevLesson   = lessonIndex > 0  ? moduleData?.lessons[lessonIndex - 1] ?? null : null;

  const { user, metadata, loading: authLoading, updateProfile } = useAuth();
  const [isCompleting, setIsCompleting]   = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [pointsGain, setPointsGain]       = useState<{ amount: number; id: number } | null>(null);

  const completedLessons: number[] = (metadata?.completedLessons as Record<string,number[]>)?.[moduleId] || [];
  const isCompleted = completedLessons.includes(lessonId);

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!moduleData || !lesson) router.push('/learn');
  }, [moduleData, lesson, router]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleComplete = async () => {
    if (!user || !moduleData || isCompleted || isCompleting) return;
    setIsCompleting(true);
    try {
      const current = (metadata?.completedLessons as Record<string,number[]>) || {};
      const modDone = current[moduleId] || [];
      if (!modDone.includes(lessonId)) {
        const updated   = [...modDone, lessonId];
        const newMap    = { ...current, [moduleId]: updated };
        const isNowFull = updated.length >= (moduleData.totalLessons);
        await updateProfile({
          completedLessons: newMap,
          gems:        (metadata?.gems        || 0) + 50,
          totalPoints: (metadata?.totalPoints || 0) + 250,
        });
        if (isNowFull && user) {
          logActivity(user.uid, 'module_completed', { module: moduleData.title });
        }
      }
      setPointsGain({ amount: 250, id: Date.now() });
      setTimeout(() => setPointsGain(null), 2000);
    } catch (e) {
      console.error('[LESSON] complete error', e);
    } finally {
      setIsCompleting(false);
    }
  };

  if (authLoading || !user || !moduleData || !lesson) return null;

  return (
    <div className="min-h-screen bg-white font-sans">

      {/* ── Points float ── */}
      <AnimatePresence>
        {pointsGain && (
          <motion.div
            key={pointsGain.id}
            initial={{ opacity: 0, y: 20, x: '-50%' }}
            animate={{ opacity: 1, y: -90, x: '-50%' }}
            exit={{ opacity: 0 }}
            className="fixed left-1/2 bottom-1/2 z-[200] pointer-events-none"
          >
            <div className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#22C55E] border-2 border-green-400 text-white shadow-2xl">
              <Trophy className="w-5 h-5" />
              <span className="text-xl font-black">+{pointsGain.amount} PTS</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Sticky header ── */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 flex items-center justify-center text-slate-400 hover:bg-slate-100 rounded-lg transition-colors cursor-default">
              <Menu className="w-5 h-5" />
            </div>
            <span className="font-bold text-[#0D1F15] text-sm truncate">
              {moduleData.title}
            </span>
          </div>
          <Link
            href={`/learn/${moduleId}`}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#0D1F15] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Kursus
          </Link>
        </div>
      </header>

      {/* ── Video player ── */}
      <div className="bg-black">
        <div className="max-w-4xl mx-auto">
          <div className="aspect-video w-full">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${lesson.videoId}?rel=0`}
              title={lesson.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-3xl mx-auto px-6 py-8">

        {/* Lesson meta */}
        <div className="mb-6">
          <p className="text-[11px] font-bold text-[#9DBDAA] uppercase tracking-widest mb-1">
            Modul {moduleId} · Pelajaran {lessonIndex + 1} · {lesson.duration}
          </p>
          <h1 className="text-2xl font-black text-[#0D1F15] leading-tight mb-2">
            {lesson.title}
          </h1>
          {/* Completion badge */}
          {isCompleted && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#22C55E] bg-[#DCFCE7] px-3 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" /> Sudah diselesaikan
            </span>
          )}
        </div>

        {/* Description */}
        <p className="text-[#4B6B57] text-[15px] leading-relaxed mb-8">
          <MathRenderer text={lesson.description} />
        </p>

        {/* Supporting material */}
        {lesson.content && (
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-5">
              <div className="h-px flex-1 bg-slate-100" />
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[#DCFCE7] rounded-full">
                <Lightbulb className="w-3.5 h-3.5 text-[#22C55E]" />
                <span className="text-[10px] font-black text-[#22C55E] uppercase tracking-widest">
                  Materi Pendukung
                </span>
              </div>
              <div className="h-px flex-1 bg-slate-100" />
            </div>
            <MathRenderer
              text={lesson.content}
              block
              className="text-slate-700 text-[15px] leading-relaxed"
            />
          </div>
        )}

        {/* ── Bottom CTAs ── */}
        <div className="border-t border-slate-100 pt-8 space-y-3">
          {/* Mark complete */}
          <button
            onClick={handleComplete}
            disabled={isCompleted || isCompleting}
            className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border text-sm font-bold transition-all ${
              isCompleted
                ? 'border-[#22C55E] text-[#22C55E] bg-[#DCFCE7] cursor-default'
                : 'border-slate-200 text-slate-700 hover:border-[#22C55E] hover:text-[#22C55E] hover:bg-[#DCFCE7]/40 active:scale-[0.98]'
            }`}
          >
            <CheckCircle2 className="w-5 h-5" />
            {isCompleted ? 'Sudah Selesai ✓' : isCompleting ? 'Menyimpan...' : 'Tandai Selesai'}
          </button>

          {/* Next or Back to Course */}
          {nextLesson ? (
            <Link
              href={`/learn/${moduleId}/${nextLesson.id}`}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-bold transition-colors active:scale-[0.98]"
            >
              Berikutnya: {nextLesson.title}
              <ChevronRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              href={`/learn/${moduleId}`}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#1A2E1F] hover:bg-[#0D1F15] text-white text-sm font-bold transition-colors active:scale-[0.98]"
            >
              Modul Selesai · Kembali ke Kursus
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>

      {/* ── Fixed bottom-right: next link + scroll top ── */}
      <div className="fixed bottom-6 right-6 flex flex-col items-end gap-2 z-40">
        {nextLesson && (
          <Link
            href={`/learn/${moduleId}/${nextLesson.id}`}
            className="flex items-center gap-2 bg-white border border-slate-200 shadow-lg text-[#22C55E] text-xs font-bold px-4 py-2 rounded-full hover:border-[#22C55E] hover:shadow-xl transition-all"
          >
            Berikutnya: {nextLesson.title.length > 28 ? nextLesson.title.slice(0, 28) + '…' : nextLesson.title}
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        )}
        {showScrollTop && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="w-10 h-10 bg-white border border-slate-200 shadow-lg rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:shadow-xl transition-all"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
