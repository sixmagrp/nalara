"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Target, Clock, Award, Lock, PlayCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

const TRYOUT_PACKAGES = [
  {
    id: "snbt-2024-1",
    title: "SNBT 2024 Simulation - Demo",
    description: "Full simulation covering Quantitative, Mathematical Reasoning, and Cognitive Potential.",
    duration: "120 mins",
    questions: 80,
    price: 0, // Free demo
    irtEnabled: true
  },
  {
    id: "snbt-2024-2",
    title: "SNBT 2024 Simulation - Package 2",
    description: "Advanced simulation with higher difficulty questions. IRT scoring applied.",
    duration: "120 mins",
    questions: 80,
    price: 1000,
    irtEnabled: true
  },
  {
    id: "math-olympiad-1",
    title: "Math Olympiad Prep - Algebra & Number Theory",
    description: "Challenging problems for Olympiad preparation.",
    duration: "90 mins",
    questions: 30,
    price: 1000,
    irtEnabled: true
  }
];

export default function TryOutPage() {
  const { user, metadata, loading: authLoading, updateProfile } = useAuth();
  const router = useRouter();
  
  const [gems, setGems] = useState(0);
  const [unlockedPackages, setUnlockedPackages] = useState<string[]>([]);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [unlocking, setUnlocking] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    // Timeout: if loading takes > 8s, force it to complete
    const timeoutId = setTimeout(() => {
      setLoading(false);
    }, 8000);

    // Always unblock loading when auth completes, even if metadata not available
    if (!authLoading) {
      // Use metadata if available, otherwise use defaults
      if (metadata) {
        setGems(metadata.gems || 0);
        setUnlockedPackages((metadata.inventory as any)?.unlockedTryouts || []);
        const prefs: any = metadata.preferences || {};
        setScores(prefs.tryoutScores || { "snbt-2024-1": 650 });
      } else {
        // Fallback: use default values if metadata not yet loaded
        setGems(0);
        setUnlockedPackages([]);
        setScores({ "snbt-2024-1": 650 });
      }
      setLoading(false);
      clearTimeout(timeoutId);
    }

    return () => clearTimeout(timeoutId);
  }, [metadata, authLoading]);

  const handleUnlock = async (pkgId: string, price: number) => {
    if (!user || !metadata) return;
    if (gems < price) return;

    setUnlocking(pkgId);
    try {
      const newGems = gems - price;
      const newUnlocked = [...unlockedPackages, pkgId];
      const currentInventory = (metadata.inventory as any) || { streakFreezes: 0, unlockedThemes: ["default"] };

      await updateProfile({
        gems: newGems,
        inventory: {
          ...currentInventory,
          unlockedTryouts: newUnlocked,
        },
      });

      setGems(newGems);
      setUnlockedPackages(newUnlocked);
    } catch (e) {
      console.error("Failed to unlock: ", e);
      alert("Failed to unlock.");
    } finally {
      setUnlocking(null);
    }
  };

  if (authLoading || !user || loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading Try Out packages...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1280px] mx-auto px-6 py-10 space-y-8 relative">
      <section className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <span className="text-orange-600 font-bold tracking-widest text-xs uppercase mb-2 block">
            Simulations & Tests
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 text-slate-900">
            Try Out (IRT System)
          </h1>
          <p className="text-slate-500 font-medium max-w-2xl">
            Test your readiness with full-length simulations. Premium Try Outs can be unlocked using Gems earned from daily practice.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-2xl px-5 py-3 self-start shrink-0">
          <span className="text-xl">💎</span>
          <span className="font-black text-blue-700 text-xl">{gems.toLocaleString()}</span>
          <span className="text-blue-600 font-semibold text-sm">Gems</span>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {TRYOUT_PACKAGES.map((pkg) => {
          const isUnlocked = pkg.price === 0 || unlockedPackages.includes(pkg.id);
          const pkgScore = scores[pkg.id];
          const isCompleted = pkgScore !== undefined;

          return (
            <Card key={pkg.id} className={`p-5 sm:p-6 flex flex-col h-full ${!isUnlocked ? 'bg-slate-50 border-slate-200' : 'bg-white hover:border-orange-200 hover:shadow-lg'} transition-all group`}>
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${!isUnlocked ? 'bg-slate-200' : 'bg-orange-50 group-hover:bg-orange-600 transition-colors'}`}>
                  {!isUnlocked ? (
                    <Lock className="w-6 h-6 text-slate-400" />
                  ) : (
                    <Target className={`w-6 h-6 ${!isUnlocked ? 'text-slate-400' : 'text-orange-600 group-hover:text-white transition-colors'}`} />
                  )}
                </div>
                {pkg.irtEnabled && (
                  <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-widest">
                    IRT Scoring
                  </span>
                )}
              </div>
              
              <h3 className={`text-xl font-bold mb-2 ${!isUnlocked ? 'text-slate-500' : 'text-slate-900 group-hover:text-orange-600 transition-colors'}`}>
                {pkg.title}
              </h3>
              <p className="text-sm text-slate-500 mb-6 flex-1">
                {pkg.description}
              </p>
              
              <div className="flex items-center gap-4 text-sm font-bold text-slate-400 mb-6">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  <span>{pkg.duration}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Target className="w-4 h-4" />
                  <span>{pkg.questions} Qs</span>
                </div>
              </div>

              {!isUnlocked ? (
                <Button 
                  onClick={() => handleUnlock(pkg.id, pkg.price)}
                  disabled={gems < pkg.price || unlocking === pkg.id}
                  className={`w-full font-bold flex items-center justify-center gap-2 ${gems >= pkg.price ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-blue-200 hover:-translate-y-0.5' : 'bg-slate-200 text-slate-400'} transition-all`}
                >
                  {unlocking === pkg.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4" /> 
                      Unlock ({pkg.price} 💎)
                    </>
                  )}
                </Button>
              ) : isCompleted ? (
                <div className="bg-green-50 rounded-xl p-4 flex items-center justify-between border border-green-100">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-green-600" />
                    <span className="font-bold text-green-900">Score: {pkgScore}</span>
                  </div>
                  <Button variant="outline" className="text-xs py-1 h-8 border-green-200 text-green-700 hover:bg-green-100 font-bold">
                    Review
                  </Button>
                </div>
              ) : (
                <Button className="w-full bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center gap-2 shadow-md hover:-translate-y-0.5 transition-all font-bold">
                  <PlayCircle className="w-4 h-4" />
                  Start Try Out
                </Button>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}