"use client";

import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";
import {
  BrainCircuit,
  Target,
  Sparkles,
  ChevronRight,
  BookOpen,
  Lightbulb,
  Calculator,
  Brain,
  PenTool,
  Languages,
  Activity,
  Sigma,
  ArrowRight,
  CheckCircle2,
  Zap,
  Trophy,
  Loader2,
  Star,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { MODULES as MODULES_DATA } from "@/lib/modules";

export default function LandingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading || user) {
    return (
      <div className="min-h-screen bg-[#faf8ff] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  const moduleIcons: Record<string, any> = {
    "01": Lightbulb,
    "02": Calculator,
    "03": Brain,
    "04": PenTool,
    "05": BookOpen,
    "06": Languages,
    "07": Activity,
    "08": Sigma,
  };

  const moduleColors: Record<string, string> = {
    "01": "from-violet-500 to-indigo-600",
    "02": "from-blue-500 to-cyan-500",
    "03": "from-emerald-500 to-teal-600",
    "04": "from-orange-400 to-rose-500",
    "05": "from-pink-500 to-rose-600",
    "06": "from-sky-400 to-blue-600",
    "07": "from-amber-400 to-orange-500",
    "08": "from-purple-500 to-violet-600",
  };

  return (
    <div className="min-h-screen bg-[#faf8ff] font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <Navbar />

      <main>
        {/* ── Hero ── */}
        <section className="relative pt-36 pb-28 px-6 overflow-hidden">
          {/* Background blobs */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-24 -left-24 w-[600px] h-[600px] bg-indigo-100/60 rounded-full blur-[140px]" />
            <div className="absolute -bottom-24 -right-24 w-[500px] h-[500px] bg-purple-100/60 rounded-full blur-[140px]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-sky-50/40 rounded-full blur-[100px]" />
          </div>

          <div className="max-w-6xl mx-auto relative z-10">
            <div className="flex flex-col items-center text-center">
              {/* Badge */}
              <div className="animate-in fade-in slide-in-from-bottom-3 duration-500 mb-6">
                <span className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 text-xs font-bold tracking-widest uppercase rounded-full border border-indigo-100">
                  <Star className="w-3 h-3 fill-indigo-400 text-indigo-400" />
                  Platform Persiapan UTBK Terbaik
                  <Star className="w-3 h-3 fill-indigo-400 text-indigo-400" />
                </span>
              </div>

              {/* Headline */}
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-600">
                <h1 className="text-[3.5rem] sm:text-[5rem] md:text-[6rem] font-black tracking-tighter text-[#131b2e] leading-[0.88] mb-6">
                  Lolos UTBK<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600">
                    Bukan Hafal.
                  </span>
                </h1>
              </div>

              {/* Subheading */}
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                <p className="text-[#5a5875] text-lg md:text-xl leading-relaxed mb-10 max-w-2xl">
                  NALARA bukan sekadar bank soal. Kami melatih <strong className="text-[#131b2e]">cara berpikirmu</strong> —
                  dari TPS hingga Literasi — dengan jalur belajar adaptif yang menyesuaikan kelemahanmu.
                </p>
              </div>

              {/* CTAs */}
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col sm:flex-row gap-4 mb-16">
                <Link href="/auth">
                  <Button className="h-14 px-10 text-base rounded-full shadow-xl shadow-indigo-200 hover:scale-105 transition-transform flex items-center gap-2">
                    Mulai Gratis
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/learn">
                  <Button variant="outline" className="h-14 px-10 text-base rounded-full border-2 hover:bg-indigo-50 transition-colors flex items-center gap-2">
                    Lihat Modul
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>

              {/* Trust signals */}
              <div className="animate-in fade-in duration-1000 flex flex-wrap justify-center gap-6 text-sm text-slate-500">
                {[
                  { icon: CheckCircle2, text: "Gratis untuk semua materi dasar" },
                  { icon: CheckCircle2, text: "8 domain UTBK lengkap" },
                  { icon: CheckCircle2, text: "Progress tersimpan otomatis" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <item.icon className="w-4 h-4 text-emerald-500" />
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Stats Bar ── */}
        <section className="py-8 px-6 bg-white border-y border-slate-100">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { val: "10.000+", label: "Pelajar Aktif" },
              { val: "1 Juta+", label: "Soal Terjawab" },
              { val: "8", label: "Domain UTBK" },
              { val: "94%", label: "Tingkat Kepuasan" },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl font-black text-[#131b2e] tracking-tighter">{stat.val}</div>
                <div className="text-xs font-bold text-indigo-500 uppercase tracking-widest mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Modules Grid ── */}
        <section className="py-24 px-6 bg-[#faf8ff]">
          <div className="max-w-6xl mx-auto">
            <div className="mb-14 text-center">
              <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Kurikulum</span>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-[#131b2e] mt-2">
                8 Domain UTBK,<br className="hidden md:block" /> Satu Platform.
              </h2>
              <p className="text-[#5a5875] mt-4 max-w-xl mx-auto text-lg">
                Mulai dari Penalaran Umum hingga Matematika SMA — semua tersedia dengan jalur belajar yang terstruktur.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {MODULES_DATA.map((mod) => {
                const Icon = moduleIcons[mod.id] || BookOpen;
                const gradient = moduleColors[mod.id] || "from-indigo-500 to-purple-600";
                return (
                  <Link key={mod.id} href={`/learn/${mod.id}`}>
                    <div className="group bg-white rounded-2xl p-6 border border-slate-100 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-50 transition-all duration-300 cursor-pointer h-full">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                        Modul {mod.id}
                      </div>
                      <h3 className="font-bold text-[#131b2e] text-sm leading-snug mb-2 group-hover:text-indigo-600 transition-colors">
                        {mod.title}
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                        {mod.description}
                      </p>
                      <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        Mulai belajar <ArrowRight className="w-3 h-3" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── How it Works ── */}
        <section className="py-24 px-6 bg-white">
          <div className="max-w-5xl mx-auto">
            <div className="mb-16 text-center">
              <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Cara Kerja</span>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-[#131b2e] mt-2">
                Belajar yang Masuk Akal
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              {/* Connector line */}
              <div className="hidden md:block absolute top-10 left-[calc(16.66%+1rem)] right-[calc(16.66%+1rem)] h-px bg-gradient-to-r from-transparent via-indigo-200 to-transparent" />

              {[
                {
                  step: "01",
                  icon: BookOpen,
                  title: "Pilih Domain",
                  desc: "Pilih salah satu dari 8 domain UTBK sesuai kebutuhan belajarmu.",
                  color: "bg-indigo-50 text-indigo-600",
                },
                {
                  step: "02",
                  icon: BrainCircuit,
                  title: "Latihan Bertahap",
                  desc: "Kerjakan soal adaptif yang makin sulit seiring pemahamanmu berkembang.",
                  color: "bg-purple-50 text-purple-600",
                },
                {
                  step: "03",
                  icon: Trophy,
                  title: "Pantau Progress",
                  desc: "Lihat peningkatanmu secara real-time dan fokus pada titik lemah.",
                  color: "bg-emerald-50 text-emerald-600",
                },
              ].map((step, i) => (
                <div key={i} className="relative text-center">
                  <div className={`w-20 h-20 ${step.color} rounded-2xl flex items-center justify-center mx-auto mb-6 relative z-10`}>
                    <step.icon className="w-9 h-9" />
                    <span className="absolute -top-2 -right-2 w-6 h-6 bg-white border-2 border-slate-100 rounded-full text-[10px] font-black text-slate-400 flex items-center justify-center">
                      {step.step}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#131b2e] mb-3">{step.title}</h3>
                  <p className="text-[#5a5875] leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section className="py-24 px-6 bg-[#faf8ff]">
          <div className="max-w-6xl mx-auto">
            <div className="mb-16 text-center">
              <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Keunggulan</span>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-[#131b2e] mt-2">
                Dirancang untuk Menang
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: BrainCircuit,
                  gradient: "from-indigo-500 to-purple-600",
                  title: "Think Mode",
                  desc: "Kami tidak mengajarkan rumus. Kami melatih logika di balik setiap soal sehingga kamu bisa menjawab variasi soal apapun.",
                  tag: null,
                },
                {
                  icon: Target,
                  gradient: "from-emerald-500 to-teal-600",
                  title: "Adaptive Path",
                  desc: "Kurikulum menyesuaikan diri dengan kemajuanmu — fokus pada kelemahan tanpa membuang waktu di materi yang sudah dikuasai.",
                  tag: null,
                },
                {
                  icon: Zap,
                  gradient: "from-amber-400 to-orange-500",
                  title: "AI Sanctuary",
                  desc: "Tutor AI 24/7 yang siap menjelaskan konsep paling rumit sekalipun dengan cara yang paling intuitif.",
                  tag: "Segera Hadir",
                },
              ].map((feat, i) => (
                <div
                  key={i}
                  className="bg-white rounded-3xl p-8 border border-slate-100 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-50/50 transition-all duration-300 group relative overflow-hidden"
                >
                  {feat.tag && (
                    <span className="absolute top-5 right-5 px-3 py-1 bg-amber-50 text-amber-600 text-[10px] font-black rounded-full uppercase tracking-wider border border-amber-100">
                      {feat.tag}
                    </span>
                  )}
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feat.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <feat.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#131b2e] mb-3">{feat.title}</h3>
                  <p className="text-[#5a5875] leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section className="py-32 px-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700" />
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-[80px]" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white/5 rounded-full blur-[80px]" />
          </div>
          <div className="max-w-3xl mx-auto text-center relative z-10">
            <span className="inline-block px-4 py-2 bg-white/10 text-white/90 text-xs font-bold tracking-widest uppercase rounded-full border border-white/20 mb-6">
              Siap Mulai?
            </span>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white mb-6 leading-tight">
              Perjalanan Lolos UTBK<br />Dimulai Hari Ini.
            </h2>
            <p className="text-white/75 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
              Ribuan pelajar sudah memulai. Jangan biarkan kelemahan materi menghentikan langkahmu.
            </p>
            <Link href="/auth">
              <button className="h-16 px-12 text-lg font-bold rounded-full bg-white text-indigo-700 hover:bg-indigo-50 hover:scale-105 transition-all shadow-2xl shadow-indigo-900/30 flex items-center gap-3 mx-auto">
                Daftar Gratis Sekarang
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="py-10 px-6 bg-[#131b2e] text-center">
        <div className="max-w-6xl mx-auto">
          <div className="text-2xl font-black tracking-tighter text-white mb-1">NALARA</div>
          <p className="text-slate-500 text-sm">Platform Persiapan UTBK · Bukan sekadar hafal, tapi paham.</p>
          <div className="mt-6 pt-6 border-t border-white/10 flex flex-wrap justify-center gap-6 text-sm text-slate-500">
            <Link href="/learn" className="hover:text-slate-300 transition-colors">Modul</Link>
            <Link href="/auth" className="hover:text-slate-300 transition-colors">Daftar</Link>
            <Link href="/auth" className="hover:text-slate-300 transition-colors">Masuk</Link>
          </div>
          <p className="text-slate-600 text-xs mt-6">© 2025 NALARA. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
