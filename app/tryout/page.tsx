"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Target, Clock, Award, ChevronRight, Lock, PlayCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

const TRYOUT_PACKAGES = [
  {
    id: "snbt-2024-1",
    title: "SNBT 2024 Simulation - Package 1",
    description: "Full simulation covering Quantitative, Mathematical Reasoning, and Cognitive Potential.",
    duration: "120 mins",
    questions: 80,
    locked: false,
    completed: false,
    score: null,
    irtEnabled: true
  },
  {
    id: "snbt-2024-2",
    title: "SNBT 2024 Simulation - Package 2",
    description: "Advanced simulation with higher difficulty questions. IRT scoring applied.",
    duration: "120 mins",
    questions: 80,
    locked: true,
    completed: false,
    score: null,
    irtEnabled: true
  },
  {
    id: "math-olympiad-1",
    title: "Math Olympiad Prep - Algebra & Number Theory",
    description: "Challenging problems for Olympiad preparation.",
    duration: "90 mins",
    questions: 30,
    locked: false,
    completed: true,
    score: 850,
    irtEnabled: true
  }
];

export default function TryOutPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading Try Out packages...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 relative pb-10">
      <section>
        <span className="text-orange-600 font-bold tracking-widest text-xs uppercase mb-2 block">
          Simulations & Tests
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 text-slate-900">
          Try Out (IRT System)
        </h1>
        <p className="text-slate-500 font-medium max-w-2xl">
          Test your readiness with full-length simulations. Our Item Response Theory (IRT) scoring system accurately measures your ability based on question difficulty.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {TRYOUT_PACKAGES.map((pkg) => (
          <Card key={pkg.id} className={`p-6 flex flex-col h-full ${pkg.locked ? 'bg-slate-50 border-slate-200' : 'bg-white hover:border-orange-200 hover:shadow-lg'} transition-all group`}>
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${pkg.locked ? 'bg-slate-200' : 'bg-orange-50 group-hover:bg-orange-600 transition-colors'}`}>
                {pkg.locked ? (
                  <Lock className="w-6 h-6 text-slate-400" />
                ) : (
                  <Target className={`w-6 h-6 ${pkg.locked ? 'text-slate-400' : 'text-orange-600 group-hover:text-white transition-colors'}`} />
                )}
              </div>
              {pkg.irtEnabled && (
                <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-widest">
                  IRT Scoring
                </span>
              )}
            </div>
            
            <h3 className={`text-xl font-bold mb-2 ${pkg.locked ? 'text-slate-500' : 'text-slate-900 group-hover:text-orange-600 transition-colors'}`}>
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

            {pkg.completed ? (
              <div className="bg-green-50 rounded-xl p-4 flex items-center justify-between border border-green-100">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-green-600" />
                  <span className="font-bold text-green-900">Score: {pkg.score}</span>
                </div>
                <Button variant="outline" className="text-xs py-1 h-8 border-green-200 text-green-700 hover:bg-green-100">
                  Review
                </Button>
              </div>
            ) : pkg.locked ? (
              <Button disabled className="w-full bg-slate-200 text-slate-500">
                Locked
              </Button>
            ) : (
              <Button className="w-full bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center gap-2">
                <PlayCircle className="w-4 h-4" />
                Start Try Out
              </Button>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}