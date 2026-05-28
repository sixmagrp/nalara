"use client";

import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  Lightbulb,
  Heart,
  Rocket,
  BrainCircuit,
  Target,
  Users,
  ArrowRight,
  Quote,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Trophy,
  Zap,
  BarChart3,
  Play,
  Star,
  ChevronRight,
  Brain,
} from "lucide-react";

// ─── Reusable animation wrappers ───────────────────────────────────────────

function FadeUp({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function FadeIn({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : {}}
      transition={{ duration: 0.7, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#faf8ff] font-sans selection:bg-indigo-100 selection:text-indigo-900">

      {/* ── Minimal Header ─────────────────────────────────────────── */}
      <header className="fixed top-0 w-full px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-xl z-50 border-b border-slate-100">
        <Link href="/" className="text-2xl font-black tracking-tighter text-indigo-600">
          NALARA
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors hidden sm:block">
            Beranda
          </Link>
          <Link href="/auth">
            <button className="h-9 px-5 text-sm font-bold rounded-full bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200 flex items-center gap-1.5">
              Mulai Gratis <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </Link>
        </div>
      </header>

      <main>

        {/* ── Hero ────────────────────────────────────────────────── */}
        <section className="relative pt-40 pb-28 px-6 overflow-hidden">
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.4, ease: "easeOut" }}
              className="absolute -top-32 -right-32 w-[600px] h-[600px] bg-indigo-100/60 rounded-full blur-[160px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.4, delay: 0.3, ease: "easeOut" }}
              className="absolute bottom-0 -left-32 w-[400px] h-[400px] bg-purple-100/50 rounded-full blur-[130px]"
            />
          </div>

          <div className="max-w-4xl mx-auto relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-block px-4 py-2 bg-indigo-50 text-indigo-600 text-xs font-bold tracking-widest uppercase rounded-full border border-indigo-100 mb-6">
                Tentang Kami
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="text-[3.5rem] md:text-[5.5rem] font-black tracking-tighter text-[#131b2e] leading-[0.88] mb-6"
            >
              Bukan Sekadar<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600">
                Platform Soal.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease: "easeOut" }}
              className="text-[#5a5875] text-xl leading-relaxed max-w-2xl"
            >
              NALARA lahir dari keyakinan bahwa setiap pelajar bisa lolos UTBK —
              bukan dengan menghafal lebih banyak, tapi dengan{" "}
              <strong className="text-[#131b2e]">berpikir lebih dalam</strong>.
            </motion.p>
          </div>
        </section>

        {/* ── Mission Quote ───────────────────────────────────────── */}
        <section className="py-20 px-6 bg-white">
          <div className="max-w-5xl mx-auto">
            <FadeUp>
              <div className="relative bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 rounded-3xl p-12 md:p-16 overflow-hidden">
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-0 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-[60px]" />
                  <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-white/5 rounded-full blur-[60px]" />
                </div>
                <Quote className="w-10 h-10 text-white/20 mb-6" />
                <blockquote className="text-white text-2xl md:text-3xl font-bold leading-relaxed mb-8 relative z-10">
                  &ldquo;Kami tidak ingin memberimu jawaban. Kami ingin memberimu cara berpikir untuk menemukan jawaban itu sendiri.&rdquo;
                </blockquote>
                <p className="text-white/60 font-semibold text-sm uppercase tracking-widest relative z-10">
                  — Misi NALARA
                </p>
              </div>
            </FadeUp>
          </div>
        </section>

        {/* ── Feature Preview ─────────────────────────────────────── */}
        <section className="py-28 px-6 bg-[#faf8ff] overflow-hidden">
          <div className="max-w-6xl mx-auto">
            <FadeUp className="text-center mb-16">
              <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Platform Preview</span>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-[#131b2e] mt-2">
                Lihat Apa yang Menunggumu
              </h2>
              <p className="text-[#5a5875] mt-4 max-w-xl mx-auto text-lg">
                Dari latihan adaptif hingga pemantauan progres — semua dirancang untuk satu tujuan.
              </p>
            </FadeUp>

            {/* Feature Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* Card 1 — Practice Question */}
              <FadeUp delay={0}>
                <motion.div
                  whileHover={{ y: -8, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden group"
                >
                  <div className="h-2 bg-gradient-to-r from-indigo-500 to-violet-500" />
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-full">Penalaran Umum</span>
                      <div className="flex gap-1">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className={`w-2 h-2 rounded-full ${i === 0 ? "bg-emerald-400" : "bg-slate-200"}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-[#131b2e] mb-4 leading-relaxed">
                      Semua kucing adalah hewan. Sebagian hewan adalah predator. Manakah simpulan yang tepat?
                    </p>
                    <div className="space-y-2">
                      {["Semua kucing adalah predator", "Sebagian kucing mungkin predator", "Tidak ada kucing yang predator"].map((opt, i) => (
                        <motion.div
                          key={i}
                          whileHover={{ x: 4 }}
                          className={`flex items-center gap-3 p-3 rounded-xl text-xs font-medium cursor-pointer transition-colors ${i === 1 ? "bg-indigo-50 text-indigo-700 border border-indigo-200" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
                        >
                          <span className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-black ${i === 1 ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-500"}`}>
                            {String.fromCharCode(65 + i)}
                          </span>
                          {opt}
                        </motion.div>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-xs text-emerald-600 font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      Think Mode aktif — logika diutamakan
                    </div>
                  </div>
                </motion.div>
              </FadeUp>

              {/* Card 2 — Progress Dashboard */}
              <FadeUp delay={0.1}>
                <motion.div
                  whileHover={{ y: -8, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
                >
                  <div className="h-2 bg-gradient-to-r from-emerald-500 to-teal-500" />
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2.5 py-1 rounded-full">Progress Kamu</span>
                      <BarChart3 className="w-4 h-4 text-slate-400" />
                    </div>
                    {/* Mini bar chart */}
                    <div className="flex items-end gap-2 h-20 mb-4">
                      {[40, 65, 55, 80, 70, 90, 85].map((h, i) => (
                        <motion.div
                          key={i}
                          initial={{ scaleY: 0 }}
                          whileInView={{ scaleY: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: i * 0.06, ease: "easeOut" }}
                          style={{ height: `${h}%`, originY: 1 }}
                          className={`flex-1 rounded-t-lg ${i === 5 ? "bg-indigo-500" : "bg-indigo-100"}`}
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: "Akurasi", val: "87%", color: "text-emerald-600" },
                        { label: "Streak", val: "12 hari", color: "text-orange-500" },
                        { label: "Soal", val: "340", color: "text-indigo-600" },
                        { label: "Level", val: "4", color: "text-purple-600" },
                      ].map((s, i) => (
                        <div key={i} className="bg-slate-50 rounded-xl p-3">
                          <div className={`text-lg font-black ${s.color}`}>{s.val}</div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{s.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </FadeUp>

              {/* Card 3 — Module Explorer */}
              <FadeUp delay={0.2}>
                <motion.div
                  whileHover={{ y: -8, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
                >
                  <div className="h-2 bg-gradient-to-r from-amber-400 to-orange-500" />
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest bg-amber-50 px-2.5 py-1 rounded-full">Modul Belajar</span>
                      <BookOpen className="w-4 h-4 text-slate-400" />
                    </div>
                    <div className="space-y-3">
                      {[
                        { name: "Penalaran Umum", pct: 72, color: "bg-indigo-500" },
                        { name: "P. Kuantitatif", pct: 45, color: "bg-blue-500" },
                        { name: "Penalaran Mat.", pct: 28, color: "bg-purple-500" },
                        { name: "Matematika SMA", pct: 15, color: "bg-rose-500" },
                      ].map((mod, i) => (
                        <motion.div key={i} whileHover={{ x: 3 }} className="cursor-pointer">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-semibold text-[#131b2e]">{mod.name}</span>
                            <span className="text-xs font-black text-slate-400">{mod.pct}%</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${mod.pct}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.8, delay: i * 0.1, ease: "easeOut" }}
                              className={`h-full rounded-full ${mod.color}`}
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    <motion.div
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className="mt-5 w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-black text-center cursor-pointer"
                    >
                      Lanjut Belajar →
                    </motion.div>
                  </div>
                </motion.div>
              </FadeUp>
            </div>

            {/* Bottom feature highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              {[
                { icon: Zap, label: "Adaptive Learning", desc: "Soal menyesuaikan kemampuanmu secara real-time", gradient: "from-indigo-500 to-violet-600" },
                { icon: Trophy, label: "Gamified Progress", desc: "Streak, gems, dan leaderboard buat belajar lebih seru", gradient: "from-amber-400 to-orange-500" },
                { icon: Brain, label: "AI Think Mode", desc: "Logika diutamakan, hafalan diminimalkan", gradient: "from-emerald-500 to-teal-600" },
              ].map((feat, i) => (
                <FadeUp key={i} delay={i * 0.1}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className="bg-white rounded-2xl border border-slate-100 p-5 flex items-start gap-4 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-50/50 transition-all duration-300"
                  >
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feat.gradient} flex items-center justify-center flex-shrink-0`}>
                      <feat.icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-[#131b2e]">{feat.label}</div>
                      <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">{feat.desc}</div>
                    </div>
                  </motion.div>
                </FadeUp>
              ))}
            </div>
          </div>
        </section>

        {/* ── The Problem ─────────────────────────────────────────── */}
        <section className="py-24 px-6 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
              <FadeUp>
                <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Masalah yang Kami Hadapi</span>
                <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-[#131b2e] mt-3 mb-6 leading-tight">
                  Sistem yang Mengajarkan Menghafal, Bukan Memahami.
                </h2>
                <p className="text-[#5a5875] text-lg leading-relaxed mb-4">
                  Siswa-siswa cerdas gagal UTBK bukan karena kurang pintar — tapi karena sistem melatih mereka mencocokkan pola tanpa benar-benar mengerti konsepnya.
                </p>
                <p className="text-[#5a5875] text-lg leading-relaxed">
                  Begitu muncul soal dengan variasi berbeda, mereka buntu. Bukan karena tak mampu, tapi karena fondasi berpikirnya rapuh.
                </p>
              </FadeUp>

              <div className="space-y-4">
                <FadeUp delay={0.1}>
                  <div className="bg-red-50 border border-red-100 rounded-2xl p-6">
                    <div className="text-xs font-bold text-red-400 uppercase tracking-widest mb-3">Cara Lama</div>
                    <ul className="space-y-2.5">
                      {[
                        "Hafal rumus tanpa paham asal-usulnya",
                        "Latihan soal tipe sama berulang-ulang",
                        "Panik saat ketemu soal variasi baru",
                        "Nilai bagus di latihan, jeblok di ujian",
                      ].map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-red-700 text-sm">
                          <span className="mt-0.5 w-4 h-4 rounded-full bg-red-200 flex-shrink-0 flex items-center justify-center text-red-500 text-[10px] font-black">✕</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </FadeUp>

                <FadeUp delay={0.2}>
                  <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6">
                    <div className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-3">Cara NALARA</div>
                    <ul className="space-y-2.5">
                      {[
                        "Pahami logika di balik setiap konsep",
                        "Jalur belajar adaptif sesuai kelemahanmu",
                        "Latihan bervariasi membangun fleksibilitas berpikir",
                        "Pemahaman mendalam = hasil konsisten",
                      ].map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-emerald-700 text-sm">
                          <CheckCircle2 className="mt-0.5 w-4 h-4 text-emerald-500 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </FadeUp>
              </div>
            </div>
          </div>
        </section>

        {/* ── Values ──────────────────────────────────────────────── */}
        <section className="py-24 px-6 bg-[#faf8ff]">
          <div className="max-w-6xl mx-auto">
            <FadeUp className="text-center mb-16">
              <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Nilai Kami</span>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-[#131b2e] mt-2">
                Yang Kami Percaya
              </h2>
            </FadeUp>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { icon: BrainCircuit, gradient: "from-indigo-500 to-violet-600", title: "Pemahaman di Atas Hafalan", desc: "Rumus bisa dilupakan. Logika yang dipahami tidak. Kami membangun fondasi berpikir, bukan daftar rumus." },
                { icon: Target, gradient: "from-emerald-500 to-teal-600", title: "Belajar yang Tepat Sasaran", desc: "Setiap menit belajarmu berharga. Kami memastikan energimu fokus pada hal yang paling perlu diperbaiki." },
                { icon: Heart, gradient: "from-rose-500 to-pink-600", title: "Aksesibel untuk Semua", desc: "Pendidikan berkualitas tidak seharusnya mahal. Materi terbaik harus bisa diakses siapa saja." },
                { icon: Lightbulb, gradient: "from-amber-400 to-orange-500", title: "Momen 'Aha!' itu Nyata", desc: "Kepuasan terbesar adalah ketika sesuatu yang sulit tiba-tiba masuk akal. Kami merancang momen itu." },
                { icon: Rocket, gradient: "from-sky-400 to-blue-600", title: "Terus Berkembang", desc: "Platform kami tumbuh bersama penggunanya. Setiap feedback membuat NALARA lebih baik." },
                { icon: Users, gradient: "from-purple-500 to-violet-600", title: "Bersama Lebih Kuat", desc: "Belajar tidak harus sendiri. Komunitas NALARA saling menguatkan menuju UTBK." },
              ].map((val, i) => (
                <FadeUp key={i} delay={(i % 3) * 0.1}>
                  <motion.div
                    whileHover={{ y: -6, boxShadow: "0 20px 40px -12px rgba(99,102,241,0.15)" }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="bg-white rounded-3xl p-8 border border-slate-100 h-full"
                  >
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${val.gradient} flex items-center justify-center mb-5`}>
                      <val.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-[#131b2e] mb-3">{val.title}</h3>
                    <p className="text-[#5a5875] text-sm leading-relaxed">{val.desc}</p>
                  </motion.div>
                </FadeUp>
              ))}
            </div>
          </div>
        </section>

        {/* ── Origin Story ────────────────────────────────────────── */}
        <section className="py-24 px-6 bg-white">
          <div className="max-w-4xl mx-auto">
            <FadeUp className="text-center mb-12">
              <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Asal Mula</span>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-[#131b2e] mt-2">
                Kenapa NALARA Dibuat
              </h2>
            </FadeUp>

            <FadeUp delay={0.15}>
              <div className="bg-[#faf8ff] rounded-3xl border border-slate-100 overflow-hidden">
                <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-violet-500" />
                <div className="p-10 md:p-14">
                  <Quote className="w-8 h-8 text-indigo-200 mb-6" />
                  <p className="text-[#131b2e] text-xl md:text-2xl font-medium leading-relaxed mb-6">
                    &ldquo;Saya menghabiskan bertahun-tahun membimbing siswa yang sebenarnya cerdas, tapi sudah meyakini diri mereka &apos;tidak bisa matematika&apos;. Masalahnya bukan di kemampuan mereka — tapi di cara mereka diajarkan. Mereka dilatih mencocokkan pola, bukan bernalar.&rdquo;
                  </p>
                  <p className="text-[#5a5875] text-lg leading-relaxed mb-8">
                    NALARA lahir dari keinginan untuk menskalakan momen{" "}
                    <em className="text-indigo-600 font-semibold">&ldquo;aha!&rdquo;</em> itu —
                    saat seorang siswa berhenti mencoba mengingat apa yang harus dilakukan,
                    dan mulai memahami apa yang masuk akal.
                  </p>
                  <div className="flex items-center gap-4 pt-6 border-t border-slate-200">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-black text-lg">N</span>
                    </div>
                    <div>
                      <div className="font-bold text-[#131b2e]">Founder, NALARA</div>
                      <div className="text-sm text-slate-500">Pendidik & Pembangun Platform</div>
                    </div>
                  </div>
                </div>
              </div>
            </FadeUp>
          </div>
        </section>

        {/* ── Stats ───────────────────────────────────────────────── */}
        <section className="py-16 px-6 bg-[#faf8ff] border-y border-slate-100">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { val: "8", label: "Domain UTBK" },
              { val: "10.000+", label: "Pelajar Aktif" },
              { val: "1 Juta+", label: "Soal Dijawab" },
              { val: "2024", label: "Tahun Berdiri" },
            ].map((s, i) => (
              <FadeUp key={i} delay={i * 0.08}>
                <div className="text-4xl font-black tracking-tighter text-[#131b2e]">{s.val}</div>
                <div className="text-xs font-bold text-indigo-500 uppercase tracking-widest mt-1">{s.label}</div>
              </FadeUp>
            ))}
          </div>
        </section>

        {/* ── CTA ─────────────────────────────────────────────────── */}
        <section className="py-28 px-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700" />
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-1/4 w-80 h-80 bg-white/5 rounded-full blur-[80px]" />
            <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-white/5 rounded-full blur-[80px]" />
          </div>
          <FadeUp className="max-w-3xl mx-auto text-center relative z-10">
            <Sparkles className="w-8 h-8 text-white/40 mx-auto mb-4" />
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-white mb-5 leading-tight">
              Bergabung dalam Perjalanan Ini
            </h2>
            <p className="text-white/70 text-lg mb-10 max-w-lg mx-auto leading-relaxed">
              Ribuan pelajar sudah membuktikan bahwa cara berpikir yang benar adalah senjata paling ampuh untuk UTBK.
            </p>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
              <Link href="/auth">
                <button className="h-14 px-10 text-base font-bold rounded-full bg-white text-indigo-700 hover:bg-indigo-50 transition-colors shadow-2xl shadow-indigo-900/30 inline-flex items-center gap-3">
                  Mulai Gratis Sekarang
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </motion.div>
          </FadeUp>
        </section>
      </main>

      {/* ── Footer ──────────────────────────────────────────────── */}
      <footer className="py-10 px-6 bg-[#131b2e] text-center">
        <div className="max-w-6xl mx-auto">
          <div className="text-2xl font-black tracking-tighter text-white mb-1">NALARA</div>
          <p className="text-slate-500 text-sm">Platform Persiapan UTBK · Bukan sekadar hafal, tapi paham.</p>
          <div className="mt-6 pt-6 border-t border-white/10 flex flex-wrap justify-center gap-6 text-sm text-slate-500">
            <Link href="/" className="hover:text-slate-300 transition-colors">Beranda</Link>
            <Link href="/learn" className="hover:text-slate-300 transition-colors">Modul</Link>
            <Link href="/auth" className="hover:text-slate-300 transition-colors">Daftar</Link>
          </div>
          <p className="text-slate-600 text-xs mt-6">© 2025 NALARA. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
