"use client";

import Link from "next/link";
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
  LogOut,
  ChevronRight,
  Play,
  Star,
  Rocket,
  Globe,
  Loader2,
  Brain,
  BookOpen
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion, AnimatePresence } from "framer-motion";
import { MODULES as MODULES_DATA } from "@/lib/modules";
import Image from "next/image";

// Generate stars outside component to satisfy strict purity rules
const STARS_DATA = [...Array(50)].map((_, i) => ({
  id: i,
  width: (i % 3 + 1) + 'px',
  height: (i % 3 + 1) + 'px',
  top: ((i * 17) % 100) + '%',
  left: ((i * 23) % 100) + '%',
  animationDuration: ((i % 3) + 2) + 's'
}));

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

  return (
    <div className="min-h-screen bg-[#faf8ff] font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <Navbar />
      
      <main>
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 px-6 overflow-hidden">
          {/* Background Accents */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-100/50 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-100/50 rounded-full blur-[120px]"></div>
          </div>

          <div className="max-w-6xl mx-auto relative z-10">
            <div className="max-w-3xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <span className="inline-block px-4 py-1.5 bg-indigo-50 text-indigo-600 text-xs font-bold tracking-widest uppercase rounded-full mb-6 border border-indigo-100">
                  The Future of Mathematical Learning
                </span>
                <h1 className="text-[4rem] md:text-[5.5rem] font-black tracking-tighter text-[#131b2e] leading-[0.9] mb-8">
                  Master Math<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600">
                    With Logic.
                  </span>
                </h1>
                <p className="text-[#464554] text-xl md:text-2xl leading-relaxed mb-10 max-w-2xl font-medium">
                  Stop memorizing formulas. Start understanding the &quot;why&quot; behind every equation with our AI-powered adaptive learning sanctuary.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/auth">
                    <Button className="h-16 px-10 text-lg rounded-full shadow-xl shadow-indigo-200 hover:scale-105 transition-transform">
                      Begin Your Journey
                    </Button>
                  </Link>
                  <Link href="/learn">
                    <Button variant="outline" className="h-16 px-10 text-lg rounded-full border-2 hover:bg-slate-50 transition-colors">
                      Explore Modules
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 px-6 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {[
                {
                  icon: BrainCircuit,
                  title: "Think Mode",
                  desc: "Our unique learning engine that prioritizes logical derivation over simple answer-finding."
                },
                {
                  icon: Target,
                  title: "Adaptive Path",
                  desc: "The curriculum evolves with you, focusing on your weak points while reinforcing your strengths."
                },
                {
                  icon: MessageSquare,
                  title: "AI Sanctuary",
                  desc: "A dedicated AI tutor available 24/7 to break down complex concepts into simple, intuitive steps.",
                  badge: "Coming Soon"
                }
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.2 }}
                  className="group relative"
                >
                  {feature.badge && (
                    <span className="absolute -top-3 left-0 px-3 py-1 bg-indigo-100 text-indigo-600 text-[10px] font-black rounded-full uppercase tracking-tighter">
                      {feature.badge}
                    </span>
                  )}
                  <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 transition-colors duration-300">
                    <feature.icon className="w-7 h-7 text-indigo-600 group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#131b2e] mb-4">{feature.title}</h3>
                  <p className="text-[#464554] leading-relaxed text-lg">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Social Proof / Stats */}
        <section className="py-20 px-6 bg-[#faf8ff] border-y border-slate-100">
          <div className="max-w-6xl mx-auto flex flex-wrap justify-center gap-12 md:gap-24">
            {[
              { label: "Active Scholars", val: "10k+" },
              { label: "Problems Solved", val: "1M+" },
              { label: "Concepts Mastered", val: "500+" },
              { label: "Success Rate", val: "94%" }
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-4xl font-black text-[#131b2e] mb-1 tracking-tighter">{stat.val}</div>
                <div className="text-xs font-bold text-indigo-600 uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="py-12 px-6 border-t border-slate-100 text-center">
        <p className="text-slate-400 text-sm font-medium">
          © 2024 Math Sanctuary. Built for the curious minds.
        </p>
      </footer>
    </div>
  );
}
