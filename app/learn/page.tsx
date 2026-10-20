"use client";

import Link from 'next/link';
import { Clock, Play, CheckCircle2, ChevronRight } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MODULES, ModuleData } from '@/lib/modules';

// Sum lesson durations → formatted string
function getTotalDuration(module: ModuleData): string {
  const total = module.lessons.reduce((acc, l) => {
    const [m, s] = l.duration.split(':').map(Number);
    return acc + m + (s || 0) / 60;
  }, 0);
  if (total < 60) return `${Math.round(total)} mnt`;
  return `${(total / 60).toFixed(1)}j`;
}

function Skeleton() {
  return (
    <div className="w-full max-w-[1240px] mx-auto px-6 py-10 md:px-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-gray-100 rounded-2xl h-80 animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export default function LearnPage() {
  const { user, metadata, loading: authLoading } = useAuth();
  const router = useRouter();
  const completedMap = (metadata?.completedLessons as Record<string, number[]>) || {};

  useEffect(() => {
    if (!authLoading && !user) router.push("/auth");
  }, [user, authLoading, router]);

  if (authLoading || !user) return <Skeleton />;

  return (
    <div className="font-sans pb-20">
      <div className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 sm:py-8 md:px-10">
        <header className="mb-6 rounded-2xl border border-[var(--border)] bg-white p-5 shadow-card sm:mb-8 sm:p-7">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--brand-800)]">NALARA · UTBK</p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">Learning Path</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Pelajari materi secara bertahap dan lanjutkan dari progres terakhir.
          </p>
        </header>

        <div className="mb-4 flex flex-col gap-1 sm:mb-5">
          <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">Modul belajar</h2>
          <p className="text-sm text-[var(--text-secondary)]">Pilih modul untuk melihat materi dan pelajarannya.</p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 2xl:grid-cols-3">
          {MODULES.map(module => {
            const done = Math.min(completedMap[module.id]?.length || 0, module.totalLessons);
            const progress = module.totalLessons > 0 ? Math.round((done / module.totalLessons) * 100) : 0;
            const dur = getTotalDuration(module);
            const Icon = module.icon;
            const complete = module.totalLessons > 0 && done >= module.totalLessons;

            return (
              <Link
                key={module.id}
                href={`/learn/${module.id}`}
                className="group relative flex min-w-0 flex-col rounded-2xl border border-[var(--border)] bg-white p-4 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] motion-reduce:transform-none motion-reduce:transition-none sm:p-5"
              >
                <div className="absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-[var(--brand-600)]" aria-hidden="true" />
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-100)] text-[var(--brand-800)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--surface-subtle)] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">Modul {module.id}</span>
                      {module.status === 'featured' && (
                        <span className="rounded-full bg-[var(--brand-100)] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--brand-800)]">Unggulan</span>
                      )}
                      {complete && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-100)] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--brand-800)]">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Selesai
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold leading-snug text-[var(--text-primary)] sm:text-lg">{module.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-2">{module.description}</p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-[var(--surface-subtle)] px-3 py-2.5">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">Pelajaran selesai</span>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-[var(--text-primary)]">{done}/{module.totalLessons}</span>
                  </div>
                  <div role="progressbar" aria-label={`Pelajaran selesai: ${done} dari ${module.totalLessons}`} aria-valuemin={0} aria-valuemax={module.totalLessons} aria-valuenow={done} className="h-2 overflow-hidden rounded-full bg-[var(--neutral-200)]">
                    <div className="h-full rounded-full bg-[var(--brand-600)] transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${progress}%` }} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{dur}</span>
                    <span>{module.domainKey}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
                  <span className="text-sm font-semibold text-[var(--brand-800)]">{done > 0 ? 'Lanjutkan belajar' : 'Mulai belajar'}</span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-100)] text-[var(--brand-800)] transition-transform group-hover:translate-x-0.5" aria-hidden="true">
                    {done > 0 ? <Play className="h-3.5 w-3.5 fill-current" /> : <ChevronRight className="h-4 w-4" />}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
