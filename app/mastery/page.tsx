"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { TriangleAlert, Plus, Flame, Award, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

const FULL_REPORT_MODULES = [
  { name: "Foundational Algebra", progress: 66, status: "In Progress", href: "/learn" },
  { name: "Trigonometric Functions", progress: 40, status: "In Progress", href: "/learn" },
  { name: "Differential Calculus", progress: 0, status: "Current Focus", href: "/learn/calculus" },
  { name: "Integral Calculus", progress: 0, status: "Locked", href: "/learn" },
  { name: "Euclidean Geometry", progress: 100, status: "Mastered", href: "/learn" },
  { name: "Matrix Algebra", progress: 20, status: "In Progress", href: "/learn" },
  { name: "Probability Theory", progress: 0, status: "Locked", href: "/learn" },
  { name: "Descriptive Statistics", progress: 0, status: "New", href: "/learn" },
  { name: "Discrete Mathematics", progress: 0, status: "Locked", href: "/learn" },
  { name: "Number Theory", progress: 0, status: "Locked", href: "/learn" },
];

export default function MasteryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [isFullReportOpen, setIsFullReportOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading your mastery data...</p>
      </div>
    );
  }

  const displayName = user.displayName || user.email?.split('@')[0] || "Scholar";

  return (
    <div className="space-y-10 pb-10 relative">
      {/* Hero */}
      <section>
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-indigo-600 tracking-widest uppercase">
            {displayName}&apos;s Academic Status
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
            Mastery Level 12
          </h2>
          <p className="text-slate-600 text-lg leading-relaxed mt-2 max-w-md">
            You&apos;re in the top 5% of Calculus students this week. Keep the
            momentum.
          </p>
        </div>
      </section>

      {/* Accuracy Trend */}
      <Card className="p-8">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Accuracy Trend</h3>
            <p className="text-sm text-slate-500">Last 7 days</p>
          </div>
          <div className="text-right">
            <span className="text-3xl font-black text-indigo-600">88%</span>
            <p className="text-xs font-bold text-indigo-400">+4.2% avg</p>
          </div>
        </div>

        {/* Mock Chart */}
        <div className="relative h-32 flex items-end justify-between gap-2">
          {[60, 45, 75, 65, 94, 80, 85].map((val, i) => (
            <div
              key={i}
              className={`w-full rounded-t-lg relative group transition-all cursor-pointer ${i === 4 ? "bg-indigo-600 shadow-lg" : "bg-indigo-100 hover:bg-indigo-200"}`}
              style={{ height: `${val}%` }}
            >
              {i === 4 && (
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded font-bold">
                  {val}%
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-4 px-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
          <span>Sun</span>
        </div>
      </Card>

      {/* Domain Proficiency */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold tracking-tight text-slate-900">
            Domain Proficiency
          </h3>
          <span onClick={() => setIsFullReportOpen(true)} className="text-xs font-bold text-indigo-600 underline underline-offset-4 cursor-pointer hover:text-indigo-800 transition-colors">
            Full Report
          </span>
        </div>
        <Card className="p-8 space-y-8 bg-slate-50 border-none">
          {[
            { name: "Algebra", score: "92%", val: 92, color: "bg-indigo-600" },
            { name: "Geometry", score: "74%", val: 74, color: "bg-indigo-600" },
            {
              name: "Calculus",
              score: "Mastered",
              val: 100,
              color: "bg-gradient-to-r from-indigo-600 to-purple-600",
              textClass: "text-indigo-600",
            },
            {
              name: "Statistics",
              score: "61%",
              val: 61,
              color: "bg-indigo-600",
            },
          ].map((topic) => (
            <Link href="/learn" key={topic.name} className="block space-y-3 group cursor-pointer active:scale-[0.99] transition-transform">
              <div className="flex justify-between items-center">
                <span
                  className={`text-sm font-bold group-hover:underline ${topic.textClass || "text-slate-900"}`}
                >
                  {topic.name}
                </span>
                <span
                  className={`text-sm font-mono font-bold ${topic.textClass || "text-slate-500"}`}
                >
                  {topic.score}
                </span>
              </div>
              <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${topic.color}`}
                  style={{ width: `${topic.val}%` }}
                ></div>
              </div>
            </Link>
          ))}
        </Card>
      </section>

      {/* Precision Targets */}
      <section className="space-y-4">
        <h3 className="text-xl font-bold tracking-tight text-slate-900">
          Precision Targets
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Link href="/learn" className="bg-red-50 p-5 rounded-xl border border-red-100 flex flex-col justify-between h-32 hover:shadow-md transition-shadow active:scale-[0.98]">
            <TriangleAlert className="w-6 h-6 text-red-500" />
            <div>
              <p className="text-[10px] font-black uppercase text-red-500/80 mb-1 tracking-wider">
                Critical Focus
              </p>
              <h4 className="font-bold text-red-900">Logarithms</h4>
            </div>
          </Link>
          <Link href="/learn" className="bg-slate-100 p-5 rounded-xl flex flex-col justify-between h-32 hover:shadow-md transition-shadow active:scale-[0.98]">
            <div className="w-0 h-0 border-l-[10px] border-l-transparent border-b-[16px] border-b-slate-400 border-r-[10px] border-r-transparent"></div>
            <div>
              <p className="text-[10px] font-black uppercase text-slate-500 mb-1 tracking-wider">
                Needs Review
              </p>
              <h4 className="font-bold text-slate-900">Circle Theorems</h4>
            </div>
          </Link>
          <Link href="/learn/calculus" className="bg-slate-100 p-5 rounded-xl flex flex-col justify-between h-32 hover:shadow-md transition-shadow active:scale-[0.98]">
            <div className="w-0 h-0 border-l-[10px] border-l-transparent border-b-[16px] border-b-slate-400 border-r-[10px] border-r-transparent"></div>
            <div>
              <p className="text-[10px] font-black uppercase text-slate-500 mb-1 tracking-wider">
                Needs Review
              </p>
              <h4 className="font-bold text-slate-900">Integration by Parts</h4>
            </div>
          </Link>
          <div className="bg-slate-50 p-5 rounded-xl flex flex-col justify-between h-32 border-2 border-dashed border-slate-200 items-center justify-center cursor-pointer hover:bg-slate-100 transition-colors">
            <Plus className="w-6 h-6 text-slate-400" />
            <p className="text-xs font-bold text-slate-400 mt-2">
              Add custom goal
            </p>
          </div>
        </div>
      </section>

      {/* Milestones & Achievements */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold tracking-tight text-slate-900">
          Recent Milestones
        </h3>
        <div className="flex overflow-x-auto pb-4 gap-6 no-scrollbar">
          <Card className="flex-shrink-0 w-64 p-6 flex flex-col items-center text-center border-slate-100">
            <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
              <Flame className="w-8 h-8 text-indigo-600 fill-indigo-600" />
            </div>
            <h4 className="font-bold text-lg text-slate-900">
              Thinking Streak
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              12 days of consistent practice
            </p>
            <div className="mt-4 px-4 py-1 bg-indigo-600 text-white text-[10px] font-bold rounded-full uppercase tracking-widest">
              Ongoing
            </div>
          </Card>

          <Card className="flex-shrink-0 w-64 p-6 flex flex-col items-center text-center border-slate-100">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
              <Award className="w-8 h-8 text-blue-600 fill-blue-600" />
            </div>
            <h4 className="font-bold text-lg text-slate-900">
              Concept Mastery
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              First 5 calculus topics mastered
            </p>
            <div className="mt-4 px-4 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-full uppercase tracking-widest">
              Locked
            </div>
          </Card>
        </div>
      </section>

      {/* Full Report Modal */}
      {isFullReportOpen && (
        <div className="fixed inset-0 z-[100] bg-[#131b2e]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg max-h-[85vh] overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.12)] flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-8 pb-6 border-b border-slate-100 flex justify-between items-center shrink-0">
              <div>
                <h3 className="text-2xl font-black text-[#131b2e]">Full Report</h3>
                <p className="text-[#464554] text-sm mt-1">Your progress across all modules</p>
              </div>
              <button onClick={() => setIsFullReportOpen(false)} className="w-10 h-10 bg-[#f2f3ff] rounded-full flex items-center justify-center text-[#464554] hover:bg-[#e0e4ff] transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-8 overflow-y-auto space-y-4 no-scrollbar">
              {FULL_REPORT_MODULES.map(mod => (
                <Link href={mod.href} key={mod.name} className="block bg-slate-50 p-5 rounded-2xl hover:shadow-md transition-all active:scale-[0.98] group">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-bold text-[#131b2e] group-hover:text-[#2a14b4] transition-colors">{mod.name}</span>
                    <span className="text-xs font-bold text-[#464554]">{mod.status}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-2 flex-1 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-[#2a14b4] rounded-full" style={{ width: `${mod.progress}%` }}></div>
                    </div>
                    <span className="text-xs font-bold text-[#2a14b4] w-8 text-right">{mod.progress}%</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
