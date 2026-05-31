"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Target, Clock, Award, Lock, PlayCircle, Loader2, ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

const TRYOUT_PACKAGES = [
  {
    id: "snbt-2024-1",
    title: "SNBT 2024 Simulation — Demo",
    description:
      "Full simulation covering Quantitative, Mathematical Reasoning, and Cognitive Potential.",
    duration: "120 mins",
    questions: 80,
    price: 0,
    irtEnabled: true,
  },
  {
    id: "snbt-2024-2",
    title: "SNBT 2024 Simulation — Package 2",
    description:
      "Advanced simulation with higher difficulty questions. IRT scoring applied.",
    duration: "120 mins",
    questions: 80,
    price: 1000,
    irtEnabled: true,
  },
  {
    id: "math-olympiad-1",
    title: "Math Olympiad Prep",
    description:
      "Challenging problems for Olympiad preparation — Algebra & Number Theory.",
    duration: "90 mins",
    questions: 30,
    price: 1000,
    irtEnabled: true,
  },
];

export default function TryOutPage() {
  const { user, metadata, loading: authLoading, updateProfile } = useAuth();
  const router = useRouter();

  const [gems, setGems] = useState(metadata?.gems || 0);
  const [unlockedPackages, setUnlockedPackages] = useState<string[]>(
    (metadata?.inventory as any)?.unlockedTryouts || []
  );
  const [scores, setScores] = useState<Record<string, number>>(
    (metadata?.preferences as any)?.tryoutScores || { "snbt-2024-1": 650 }
  );
  const [unlocking, setUnlocking] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.push("/auth");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (metadata) {
      setGems(metadata.gems || 0);
      setUnlockedPackages((metadata.inventory as any)?.unlockedTryouts || []);
      const prefs: any = metadata.preferences || {};
      setScores(prefs.tryoutScores || { "snbt-2024-1": 650 });
    }
  }, [metadata]);

  const handleUnlock = async (pkgId: string, price: number) => {
    if (!user || !metadata) return;
    if (gems < price) return;
    setUnlocking(pkgId);
    try {
      const newGems = gems - price;
      const newUnlocked = [...unlockedPackages, pkgId];
      const currentInventory = (metadata.inventory as any) || {
        streakFreezes: 0,
        unlockedThemes: ["default"],
      };
      await updateProfile({
        gems: newGems,
        inventory: { ...currentInventory, unlockedTryouts: newUnlocked },
      });
      setGems(newGems);
      setUnlockedPackages(newUnlocked);
    } catch (e) {
      console.error("Failed to unlock:", e);
      alert("Failed to unlock.");
    } finally {
      setUnlocking(null);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 text-[#22C55E] animate-spin" />
        <p className="text-sm font-bold">Loading Try Out packages...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1280px] mx-auto px-6 py-10 md:px-10 lg:py-14 space-y-10 pb-20 relative">

      {/* ── Under Development Overlay ── */}
      {/* inset accounts for: top header (64px desktop / 0 mobile), bottom nav (80px mobile / 0 desktop), left sidebar (280px desktop / 0 mobile) */}
      <div className="fixed top-0 left-0 right-0 bottom-[72px] lg:bottom-0 lg:left-[280px] z-[90] flex flex-col items-center justify-center bg-[#F7FEFB]/85 backdrop-blur-md pointer-events-auto">
        <div className="bg-white rounded-3xl shadow-2xl border border-[#E2F0E8] px-8 py-10 flex flex-col items-center gap-5 max-w-sm mx-4 text-center">
          <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center text-3xl shadow-inner">
            🔧
          </div>
          <div>
            <p className="text-[10px] font-black tracking-[0.2em] text-amber-500 uppercase mb-2">Coming Soon</p>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Under Development</h2>
            <p className="text-slate-500 text-sm font-medium mt-2 leading-relaxed">
              Fitur Try Out sedang dalam pengembangan. Nantikan rilisnya!
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-[#DCFCE7] px-4 py-2 rounded-full">
            <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
            <span className="text-xs font-black text-[#16A34A]">Segera hadir</span>
          </div>
          <button
            onClick={() => router.push("/dashboard")}
            className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors mt-1"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Dashboard
          </button>
        </div>
      </div>

      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
        <div>
          <p className="text-xs font-black tracking-[0.2em] text-[#0EA5E9] uppercase mb-2">
            Simulations &amp; Tests
          </p>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-tight">
            Try Out
          </h1>
          <p className="text-slate-500 font-medium mt-3 max-w-md leading-relaxed">
            Uji kesiapanmu dengan simulasi full-length. Buka paket premium
            menggunakan Gems yang kamu kumpulkan dari latihan harian.
          </p>
        </div>

        {/* Gem balance */}
        <div className="flex items-center gap-2.5 bg-[#FEF3C7] border border-[#FEF3C7] rounded-2xl px-5 py-3.5 self-start shrink-0">
          <span className="text-xl">💎</span>
          <div>
            <p className="font-black text-[#d97706] text-lg leading-none">
              {gems.toLocaleString()}
            </p>
            <p className="text-[10px] font-bold text-[#F59E0B] uppercase tracking-wider mt-0.5">
              Gems
            </p>
          </div>
        </div>
      </section>

      {/* Package Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {TRYOUT_PACKAGES.map((pkg) => {
          const isUnlocked = pkg.price === 0 || unlockedPackages.includes(pkg.id);
          const pkgScore   = scores[pkg.id];
          const isCompleted = pkgScore !== undefined;

          return (
            <Card
              key={pkg.id}
              className={`p-6 flex flex-col h-full rounded-2xl border transition-all group ${
                !isUnlocked
                  ? "bg-slate-50 border-slate-200"
                  : "bg-white border-slate-100 hover:border-[#0EA5E9]/40 hover:shadow-raised"
              }`}
            >
              {/* Card header */}
              <div className="flex justify-between items-start mb-5">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                    !isUnlocked
                      ? "bg-slate-200"
                      : "bg-[#E0F2FE] group-hover:bg-[#0EA5E9]"
                  }`}
                >
                  {!isUnlocked ? (
                    <Lock className="w-5 h-5 text-slate-400" />
                  ) : (
                    <Target
                      className={`w-5 h-5 transition-colors ${
                        isUnlocked
                          ? "text-[#0EA5E9] group-hover:text-white"
                          : "text-slate-400"
                      }`}
                    />
                  )}
                </div>
                {pkg.irtEnabled && (
                  <span className="bg-[#E0F2FE] text-[#0EA5E9] text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border border-[#bae6fd]">
                    IRT
                  </span>
                )}
              </div>

              {/* Title + desc */}
              <h3
                className={`text-lg font-black mb-2 leading-snug transition-colors ${
                  !isUnlocked
                    ? "text-slate-400"
                    : "text-slate-900 group-hover:text-[#0EA5E9]"
                }`}
              >
                {pkg.title}
              </h3>
              <p className="text-sm text-slate-500 mb-6 flex-1 leading-relaxed">
                {pkg.description}
              </p>

              {/* Meta */}
              <div className="flex items-center gap-5 text-xs font-bold text-slate-400 mb-6">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {pkg.duration}
                </div>
                <div className="flex items-center gap-1.5">
                  <Target className="w-4 h-4" />
                  {pkg.questions} soal
                </div>
              </div>

              {/* CTA */}
              {!isUnlocked ? (
                <Button
                  onClick={() => handleUnlock(pkg.id, pkg.price)}
                  disabled={gems < pkg.price || unlocking === pkg.id}
                  className={`w-full font-bold flex items-center justify-center gap-2 transition-all ${
                    gems >= pkg.price
                      ? "bg-[#0EA5E9] hover:bg-[#0284c7] text-white shadow-md hover:shadow-sky-200 hover:-translate-y-0.5"
                      : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  {unlocking === pkg.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Buka ({pkg.price} 💎)
                    </>
                  )}
                </Button>
              ) : isCompleted ? (
                <div className="bg-emerald-50 rounded-xl p-4 flex items-center justify-between border border-emerald-100">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-600" />
                    <span className="font-bold text-emerald-900 text-sm">
                      Skor: {pkgScore}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    className="text-xs py-1 h-8 border-emerald-200 text-emerald-700 hover:bg-emerald-100 font-bold"
                  >
                    Review
                  </Button>
                </div>
              ) : (
                <Button className="w-full bg-[#0EA5E9] hover:bg-[#0284c7] text-white flex items-center justify-center gap-2 shadow-md hover:-translate-y-0.5 transition-all font-bold">
                  <PlayCircle className="w-4 h-4" />
                  Mulai Try Out
                </Button>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
