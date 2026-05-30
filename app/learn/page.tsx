"use client";

import Link from 'next/link';
import { Clock, Play, BrainCircuit, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MODULES, ModuleData } from '@/lib/modules';

// Per-module gradient cover themes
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
  const domainProficiency = metadata?.domainProficiency || {};
  const completedMap = (metadata?.completedLessons as Record<string, number[]>) || {};

  useEffect(() => {
    if (!authLoading && !user) router.push("/auth");
  }, [user, authLoading, router]);

  if (authLoading || !user) return <Skeleton />;

  return (
    <div className="font-sans pb-20">

      {/* ── Top Banner ── */}
      <div className="bg-white border-b border-[#E2F0E8] px-6 py-8 text-center">
        <p className="text-[#4B6B57] text-[15px] max-w-2xl mx-auto leading-relaxed">
          Percepat persiapan UTBK dengan modul yang dirancang secara adaptif.
          Setiap perjalanan membawa kamu dari pemahaman dasar ke kemampuan master.
        </p>
      </div>

      <div className="w-full max-w-[1240px] mx-auto px-6 py-8 md:px-10">

        {/* ── Section Title ── */}
        <div className="mb-7">
          <h2 className="text-2xl font-black text-[#0D1F15]">Modul yang Kamu Ikuti</h2>
          <p className="text-[#4B6B57] text-sm mt-1">Lanjutkan belajar dari pelajaran terakhirmu</p>
        </div>

        {/* ── Module Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MODULES.map(module => {
            const gradient = MODULE_THEMES[module.id] || MODULE_THEMES["01"];
            const prof     = Math.round(domainProficiency[module.domainKey] || 0);
            const done     = completedMap[module.id]?.length || 0;
            const dur      = getTotalDuration(module);
            const Icon     = module.icon;

            return (
              <div
                key={module.id}
                className="bg-white rounded-2xl overflow-hidden border border-[#E2F0E8] shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 group"
              >
                {/* ── Cover ── */}
                <div className={`relative h-48 bg-gradient-to-br ${gradient} overflow-hidden`}>
                  {/* Large translucent icon */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-[0.07] pointer-events-none">
                    <Icon className="w-56 h-56" />
                  </div>

                  {/* Status chips — top left */}
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    {module.status === 'featured' && (
                      <span className="bg-white/90 backdrop-blur-sm text-[#0D1F15] text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                        Unggulan
                      </span>
                    )}
                    {prof === 100 && (
                      <span className="bg-[#22C55E]/90 backdrop-blur-sm text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Selesai
                      </span>
                    )}
                  </div>

                  {/* Nalara branding — top right */}
                  <div className="absolute top-3 right-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-3 py-1 flex items-center gap-1.5">
                    <BrainCircuit className="w-3 h-3 text-white/80" />
                    <span className="text-white/80 text-[10px] font-black tracking-wider">Nalara</span>
                  </div>

                  {/* Title overlay — bottom */}
                  <div className="absolute bottom-0 left-0 right-0 px-4 py-3 bg-gradient-to-t from-black/65 to-transparent">
                    <p className="text-white/55 text-[9px] font-bold uppercase tracking-[0.18em] mb-0.5">
                      Modul {module.id}
                    </p>
                    <h3 className="text-white font-black text-base leading-tight group-hover:text-green-200 transition-colors">
                      {module.title}
                    </h3>
                  </div>
                </div>

                {/* ── Card Body ── */}
                <div className="p-5">
                  {/* Duration + CTA row */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1.5 text-[#4B6B57] text-sm">
                      <Clock className="w-4 h-4" />
                      <span className="font-medium">{dur}</span>
                    </div>
                    <Link
                      href={`/learn/${module.id}`}
                      className="bg-[#22C55E] hover:bg-[#16A34A] text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors active:scale-95"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      {prof > 0 ? 'Lanjutkan' : 'Mulai Belajar'}
                    </Link>
                  </div>

                  {/* Description */}
                  <p className="text-[#4B6B57] text-sm leading-relaxed mb-4">
                    {module.description}
                  </p>

                  {/* Progress bar — only if started */}
                  {prof > 0 && (
                    <div className="mb-4">
                      <div className="flex justify-between text-[10px] font-bold text-[#4B6B57] mb-1.5">
                        <span>{done} dari {module.totalLessons} pelajaran</span>
                        <span className="text-[#22C55E]">{prof}%</span>
                      </div>
                      <div className="flex gap-1">
                        {[...Array(module.totalLessons)].map((_, i) => (
                          <div
                            key={i}
                            className={`h-1 flex-1 rounded-full ${i < done ? 'bg-[#22C55E]' : 'bg-[#E2F0E8]'}`}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Domain tag */}
                  <span className="inline-block text-[11px] border border-[#E2F0E8] text-[#4B6B57] px-2.5 py-1 rounded-full font-medium">
                    {module.domainKey}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
