"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  BookOpen,
  Flame,
  Target,
  PlayCircle,
  BrainCircuit,
  MessageSquare,
  ChevronRight,
  Calculator,
  Sigma,
  X,
  GraduationCap
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [selectedWeakTopic, setSelectedWeakTopic] = useState<{title: string, mastery: string, desc: string} | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      const unsubscribe = onSnapshot(userRef, (doc) => {
        if (doc.exists()) {
          setUserProfile(doc.data());
        }
      });
      return () => unsubscribe();
    }
  }, [user]);

  if (authLoading || !user) {
    return null; // or a loading spinner
  }

  const displayName = user.displayName || user.email?.split('@')[0] || "Scholar";
  
  const totalQuestions = userProfile?.totalQuestionsDone || 0;
  const accuracy = Math.round(userProfile?.accuracy || 0);
  const streak = userProfile?.streakCount || 0;
  const dailyDone = userProfile?.dailyQuestionsDone || 0;
  const dailyTarget = 10;

  return (
    <div className="space-y-8 relative">
      <section>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-1">
          Welcome back, {displayName}
        </h1>
        <p className="text-slate-500 font-medium">
          Ready for today&apos;s mathematical deep dive?
        </p>
      </section>

      {/* Progress Summary */}
      <section className="grid grid-cols-2 gap-4">
        <Card className="col-span-2 p-6 flex items-center justify-between">
          <div>
            <span className="text-sm font-semibold text-slate-500 block mb-1">
              Total Questions
            </span>
            <span className="text-4xl font-black text-indigo-600">{totalQuestions.toLocaleString()}</span>
          </div>
          <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center">
            <BookOpen className="w-8 h-8 text-indigo-600" />
          </div>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <span className="text-sm font-semibold text-slate-500 block">
            Accuracy
          </span>
          <div className="mt-4 flex items-baseline gap-1">
            <span className="text-3xl font-black text-slate-900">{accuracy}</span>
            <span className="text-lg font-bold text-slate-500">%</span>
          </div>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <span className="text-sm font-semibold text-slate-500 block">
            Current Streak
          </span>
          <div className="mt-4 flex items-center gap-2">
            <span className="text-3xl font-black text-slate-900">{streak}</span>
            <Flame className={`w-8 h-8 ${streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-slate-300'}`} />
          </div>
        </Card>
      </section>

      {/* Daily Target */}
      <Card className="p-6 bg-slate-50 border-none">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Daily Target
          </h2>
          <span className="text-sm font-bold text-indigo-600 px-3 py-1 bg-indigo-100 rounded-full">
            {Math.min(dailyDone, dailyTarget)} / {dailyTarget} solved
          </span>
        </div>
        <div className="flex gap-2">
          {Array.from({ length: dailyTarget }).map((_, i) => (
            <div 
              key={i} 
              className={`h-3 flex-1 rounded-full ${i < dailyDone ? 'bg-indigo-600' : 'bg-indigo-100'}`}
            ></div>
          ))}
        </div>
        <p className="mt-4 text-sm font-medium text-slate-500">
          {dailyDone >= dailyTarget 
            ? "Daily target achieved! You're a math master!" 
            : `Finish ${dailyTarget - dailyDone} more to keep your streak alive!`}
        </p>
      </Card>

      {/* Quick Actions */}
      <section className="flex flex-col gap-3">
        <Link href="/practice">
          <Button className="w-full h-16 text-lg flex items-center justify-center gap-3">
            <PlayCircle className="w-6 h-6" />
            Start Practice
          </Button>
        </Link>
        <div className="grid grid-cols-2 gap-3">
          <Link href="/assistant">
            <Button
              variant="secondary"
              className="w-full h-14 flex items-center justify-center gap-2"
            >
              <BrainCircuit className="w-5 h-5 text-indigo-600" />
              AI Tutor
            </Button>
          </Link>
          <Button className="h-14 bg-[#5865F2] hover:bg-[#4752C4] text-white border-none flex items-center justify-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Discord
          </Button>
        </div>
      </section>

      {/* Recommended Practice */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Weak Topics
          </h2>
          <Link
            href="/mastery"
            className="text-sm font-bold text-indigo-600 hover:underline"
          >
            View Analysis
          </Link>
        </div>
        <div className="space-y-4">
          <Card 
            onClick={() => setSelectedWeakTopic({
              title: "Calculus: Limits", 
              mastery: "42%", 
              desc: "You've been struggling with evaluating limits approaching infinity and indeterminate forms. Reviewing the foundational concepts will help improve your accuracy."
            })}
            className="p-5 flex items-center gap-4 border-l-4 border-l-red-500 cursor-pointer hover:shadow-md transition-shadow active:scale-[0.98]"
          >
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center">
              <Sigma className="w-6 h-6 text-red-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-slate-900">Calculus: Limits</h3>
              <p className="text-xs font-medium text-slate-500">
                Mastery: 42% • Needs Attention
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </Card>

          <Card 
            onClick={() => setSelectedWeakTopic({
              title: "Trigonometric Identities", 
              mastery: "68%", 
              desc: "You're improving, but double-angle and half-angle identities are still causing some errors. A quick refresher will solidify your understanding."
            })}
            className="p-5 flex items-center gap-4 border-l-4 border-l-amber-400 cursor-pointer hover:shadow-md transition-shadow active:scale-[0.98]"
          >
            <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center">
              <Calculator className="w-6 h-6 text-amber-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-slate-900">
                Trigonometric Identities
              </h3>
              <p className="text-xs font-medium text-slate-500">
                Mastery: 68% • Improving
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </Card>
        </div>
      </section>

      {/* Weak Topic Popup Modal */}
      {selectedWeakTopic && (
        <div className="fixed inset-0 z-[100] bg-[#131b2e]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.12)] animate-in zoom-in-95 duration-300 relative">
            <button 
              onClick={() => setSelectedWeakTopic(null)} 
              className="absolute top-6 right-6 w-8 h-8 bg-[#f2f3ff] rounded-full flex items-center justify-center text-[#464554] hover:bg-[#e0e4ff] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            
            <div className="p-8 pt-10">
              <div className="w-16 h-16 bg-[#f2f3ff] rounded-full flex items-center justify-center mb-6">
                <BrainCircuit className="w-8 h-8 text-[#2a14b4]" />
              </div>
              <h3 className="text-2xl font-black text-[#131b2e] mb-2">{selectedWeakTopic.title}</h3>
              <div className="inline-block bg-red-50 text-red-600 text-xs font-bold px-3 py-1 rounded-full mb-4">
                Current Mastery: {selectedWeakTopic.mastery}
              </div>
              <p className="text-[#464554] text-sm leading-relaxed mb-8">
                {selectedWeakTopic.desc}
              </p>
              
              <Link 
                href="/learn/calculus" 
                className="w-full bg-gradient-to-br from-[#2a14b4] to-[#4338ca] text-white font-bold py-4 rounded-full flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all shadow-[0_10px_20px_rgba(42,20,180,0.15)]"
              >
                <GraduationCap className="w-5 h-5" />
                Learn this Topic
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
