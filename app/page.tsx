"use client";

import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  BrainCircuit,
  Target,
  MessageSquare,
  ArrowRight,
  Sparkles,
  LogIn,
  LogOut
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const { user, signInWithGoogle, logout } = useAuth();
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#faf8ff]">
      <Navbar />

      <main className="pt-32 pb-20 px-6 max-w-6xl mx-auto">
        {/* Hero Section */}
        <section className="text-center max-w-4xl mx-auto mb-32">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 text-indigo-600 font-semibold text-sm mb-8">
            <Sparkles className="w-4 h-4" />
            <span>The Intellectual Sanctuary for Mathematics</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-[1.1] mb-6 text-slate-900">
            Belajar matematika dengan cara{" "}
            <span className="text-indigo-600 italic">berpikir</span>, bukan
            menghafal.
          </h1>
          <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            NALARA is not about finding the answer fast. It&apos;s about
            building the mental models to solve any problem.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {user ? (
              <Button size="lg" className="w-full sm:w-auto group" onClick={() => router.push('/practice')}>
                Continue Practice
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            ) : (
              <Button size="lg" className="w-full sm:w-auto group" onClick={() => router.push('/auth')}>
                Start Learning
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            )}
            <Button variant="secondary" size="lg" className="w-full sm:w-auto">
              Join Community
            </Button>
          </div>
        </section>

        {/* Problem & Solution */}
        <section className="grid md:grid-cols-2 gap-12 mb-32">
          <div className="space-y-6">
            <span className="text-indigo-600 font-bold text-sm tracking-widest uppercase">
              The Challenge
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 leading-tight">
              Stop Rote Memorization.
            </h2>
            <Card className="p-6 border-l-4 border-l-red-500">
              <p className="text-slate-700 font-medium">
                Traditional methods focus on formula templates that are easily
                forgotten after the exam.
              </p>
            </Card>
            <Card className="p-6">
              <p className="text-slate-700 leading-relaxed">
                Math isn&apos;t a list of rules; it&apos;s a{" "}
                <span className="font-bold text-slate-900">
                  language of logic
                </span>
                . When you memorize, you lose the ability to solve unfamiliar
                problems.
              </p>
            </Card>
          </div>
          <div className="space-y-6">
            <span className="text-indigo-600 font-bold text-sm tracking-widest uppercase">
              The Solution
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 leading-tight">
              Architected for Understanding.
            </h2>
            <Card className="p-8 bg-indigo-600 text-white border-none relative overflow-hidden">
              <BrainCircuit className="absolute -bottom-4 -right-4 w-32 h-32 opacity-10" />
              <h3 className="text-2xl font-bold mb-3">AI-Assisted Clarity</h3>
              <p className="text-indigo-100 leading-relaxed">
                Our AI doesn&apos;t give answers; it provides the Socratic hints
                you need to discover the solution yourself.
              </p>
            </Card>
            <Card className="p-8">
              <Target className="w-10 h-10 text-indigo-600 mb-4" />
              <h3 className="text-2xl font-bold mb-3 text-slate-900">
                Structured Practice
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Concept-based challenges designed to bridge the gap between
                theory and intuition.
              </p>
            </Card>
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-32 max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">
              Your Mastery Loop
            </h2>
          </div>
          <div className="space-y-8 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
            {[
              {
                title: "Deep Practice",
                desc: "Engage with curated problems that challenge your mental models.",
              },
              {
                title: "Instant Intuition",
                desc: "Get real-time feedback that points out logical fallacies, not just typos.",
              },
              {
                title: "AI Synthesis",
                desc: "Use the AI Tutor to break down complex proofs into digestible insights.",
              },
              {
                title: "Level Up",
                desc: "Track your progress via our mastery metrics, not just points.",
              },
            ].map((step, i) => (
              <div
                key={i}
                className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
              >
                <div className="flex items-center justify-center w-12 h-12 rounded-full border-4 border-white bg-indigo-600 text-white font-bold shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                  {i + 1}
                </div>
                <Card className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-6 hover:shadow-lg transition-shadow">
                  <h4 className="font-bold text-lg mb-2 text-slate-900">
                    {step.title}
                  </h4>
                  <p className="text-slate-600 text-sm">{step.desc}</p>
                </Card>
              </div>
            ))}
          </div>
        </section>

        {/* Community */}
        <section className="mb-32">
          <Card className="bg-[#5865F2] p-12 text-center text-white border-none relative overflow-hidden">
            <MessageSquare className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 opacity-10" />
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                The Discord Ecosystem
              </h2>
              <p className="text-lg text-indigo-100 mb-8">
                Join 5,000+ students and mentors solving the world&apos;s most
                elegant puzzles together.
              </p>
              <Button
                className="bg-white text-[#5865F2] hover:bg-slate-50"
                size="lg"
              >
                <MessageSquare className="w-5 h-5 mr-2" />
                Join NALARA Hub
              </Button>
            </div>
          </Card>
        </section>

        {/* Final CTA */}
        <section className="text-center pb-20">
          <h2 className="text-4xl font-black mb-6 text-slate-900">
            Ready for Clarity?
          </h2>
          <p className="text-slate-600 mb-10 text-lg">
            Bersiaplah melihat matematika dari kacamata yang berbeda.
          </p>
          <Button size="lg" className="px-12" onClick={() => router.push('/auth')}>
            Join Now for Free
          </Button>
        </section>
      </main>
    </div>
  );
}
