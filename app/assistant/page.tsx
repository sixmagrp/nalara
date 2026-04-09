"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import {
  BrainCircuit,
  Lightbulb,
  Sparkles,
  ArrowRight,
  ArrowUp,
  ChevronRight,
  Loader2,
  AlertCircle
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion, AnimatePresence } from "framer-motion";

export default function AssistantPage() {
  const [showHint, setShowHint] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [gems, setGems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [prompt, setPrompt] = useState("");
  const [deducting, setDeducting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [recentDeduction, setRecentDeduction] = useState(false);

  const COST_PER_PROMPT = 10;

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    async function fetchUserData() {
      if (!user) return;
      try {
        const docSnap = await getDoc(doc(db, "users", user.uid));
        if (docSnap.exists()) {
          const data = docSnap.data();
          setGems(data.gems || 0);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchUserData();
  }, [user]);

  const handleAsk = async () => {
    if (!prompt.trim() || !user) return;
    if (gems < COST_PER_PROMPT) {
      setErrorMsg(`Not enough gems! (${COST_PER_PROMPT} 💎 required)`);
      setTimeout(() => setErrorMsg(""), 3000);
      return;
    }

    setDeducting(true);
    try {
      const newGems = gems - COST_PER_PROMPT;
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, { gems: newGems }, { merge: true });
      setGems(newGems);
      setPrompt("");
      setShowHint(false); // reset simulation
      
      // Show cool deduction animation
      setRecentDeduction(true);
      setTimeout(() => setRecentDeduction(false), 2500);

    } catch (e) {
      console.error(e);
      setErrorMsg("Transaction failed.");
      setTimeout(() => setErrorMsg(""), 3000);
    } finally {
      setDeducting(false);
    }
  };

  if (authLoading || (!user && !authLoading) || loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Initializing Connection...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1280px] mx-auto px-6 pt-10 flex flex-col min-h-full h-full relative">
      
      <AnimatePresence>
        {recentDeduction && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white px-4 py-2 rounded-full font-bold shadow-lg flex items-center gap-2"
          >
            <span className="text-lg">💎</span> -{COST_PER_PROMPT} Gems
          </motion.div>
        )}
      </AnimatePresence>

      {/* Coming Soon Overlay */}
      <div className="absolute inset-0 z-[100] bg-white/40 backdrop-blur-[2px] flex items-center justify-center pointer-events-auto">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/90 p-8 rounded-[2.5rem] shadow-2xl border border-indigo-100 flex flex-col items-center text-center gap-4 max-w-sm mx-4"
        >
          <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-2">
            <BrainCircuit className="w-8 h-8 text-indigo-600" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">Coming Soon</h3>
          <p className="text-slate-500 font-medium text-sm leading-relaxed">
            The Oracle is currently being calibrated for UTBK SNBT logic. Stay tuned for a smarter, more powerful AI Tutor experience.
          </p>
          <button 
            onClick={() => router.push('/dashboard')}
            className="mt-2 w-full py-3 bg-indigo-600 text-white font-black rounded-xl text-xs tracking-widest uppercase hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
          >
            Back to Dashboard
          </button>
        </motion.div>
      </div>

      <section className="mb-6 shrink-0 flex items-start justify-between">
        <div>
          <h2 className="text-3xl flex items-center gap-2 font-extrabold tracking-tight text-slate-900 mb-2">
            AI Tutor <span className="text-[10px] font-black tracking-widest uppercase bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md align-middle mb-1">Coming Soon</span>
          </h2>
          <p className="text-slate-500 text-sm leading-relaxed max-w-md">
            Master calculus and algebra through guided discovery. Our next-gen AI mentor is almost ready.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-2xl px-4 py-2 shrink-0">
          <span className="text-lg">💎</span>
          <span className="font-black text-blue-700 text-lg">{gems.toLocaleString()}</span>
        </div>
      </section>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto space-y-6 pb-32 no-scrollbar">
        {/* User Message */}
        <div className="flex justify-end ml-12">
          <div className="bg-indigo-600 text-white p-5 rounded-t-2xl rounded-bl-2xl shadow-sm">
            <p className="text-[15px] font-medium leading-relaxed">
              Can you help me understand the Power Rule in differentiation?
              I&apos;m stuck on why we subtract one from the exponent.
            </p>
          </div>
        </div>

        {/* AI Response: Concept */}
        <div className="flex justify-start mr-8">
          <Card className="p-6 rounded-t-2xl rounded-br-2xl border-none shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-indigo-600">
              <BrainCircuit className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-widest">
                Mastery Concept
              </span>
            </div>
            <p className="text-slate-700 leading-relaxed text-[15px]">
              The Power Rule is a shortcut to find the derivative of functions
              like{" "}
              <code className="bg-slate-100 px-1.5 py-0.5 rounded text-indigo-600 font-mono">
                xⁿ
              </code>
              . Instead of using the long limit definition, we follow a specific
              pattern.
            </p>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <p className="text-center font-mono text-indigo-600 font-bold text-lg leading-none">
                d/dx [xⁿ] = n · xⁿ⁻¹
              </p>
            </div>
          </Card>
        </div>

        {/* AI Response: Hint */}
        <div className="flex justify-start mr-8">
          <Card className="p-6 rounded-r-2xl border-l-4 border-l-indigo-300 border-y-none border-r-none shadow-sm space-y-4 w-full">
            <div className="flex items-center gap-2 text-slate-500">
              <Lightbulb className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-widest">
                Guided Hint 1 of 3
              </span>
            </div>
            <p className="text-slate-700 text-[15px] leading-relaxed">
              Think of the derivative as the <strong>rate of change</strong>. If
              you have a square with side <em className="font-serif">x</em>, its
              area is <code className="font-mono">x²</code>. If you increase{" "}
              <em className="font-serif">x</em> slightly, how much does the area
              grow?
            </p>
            {!showHint ? (
              <button
                onClick={() => setShowHint(true)}
                className="w-full py-3 bg-indigo-50 text-indigo-600 font-bold rounded-xl text-sm tracking-wide transition-all active:scale-95 flex items-center justify-center gap-2 hover:bg-indigo-100"
              >
                <span>Next Hint</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-slate-700 text-[15px] leading-relaxed">
                  The area grows by adding two rectangles of area{" "}
                  <code className="font-mono">1·x</code> and{" "}
                  <code className="font-mono">x·1</code>, plus a tiny corner{" "}
                  <code className="font-mono">1·1</code>. The main growth is{" "}
                  <code className="font-mono">2x</code>. Notice how{" "}
                  <code className="font-mono">x²</code> became{" "}
                  <code className="font-mono">2x¹</code>?
                </p>
              </div>
            )}
          </Card>
        </div>

        {/* AI Response: Breakdown */}
        {showHint && (
          <div className="flex justify-start mr-8">
            <Card className="p-6 rounded-xl border border-indigo-100 shadow-sm space-y-5">
              <div className="flex items-center gap-2 text-indigo-600">
                <Sparkles className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Logical Breakdown
                </span>
              </div>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-none w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-xs font-bold text-indigo-600">
                    1
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    The exponent <strong className="text-slate-900">n</strong>{" "}
                    moves to the front as a multiplier.
                  </p>
                </div>
                <div className="flex gap-4">
                  <div className="flex-none w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-xs font-bold text-indigo-600">
                    2
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    We subtract <strong className="text-slate-900">1</strong>{" "}
                    because differentiating reduces the degree of the polynomial
                    by one level of complexity.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Suggested Prompts */}
        <div className="pt-4">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-4 px-2">
            Deepen your understanding
          </h3>
          <div className="flex flex-col gap-3">
            <button 
              onClick={() => setPrompt("Explain the Chain Rule visually")}
              className="bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm text-slate-700 p-4 rounded-2xl text-left text-sm font-medium transition-all flex items-center justify-between group"
            >
              <span>Explain the Chain Rule visually</span>
              <ChevronRight className="w-5 h-5 text-indigo-400 group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => setPrompt("Why does the derivative of a constant equal zero?")}
              className="bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm text-slate-700 p-4 rounded-2xl text-left text-sm font-medium transition-all flex items-center justify-between group"
            >
              <span>Why does the derivative of a constant equal zero?</span>
              <ChevronRight className="w-5 h-5 text-indigo-400 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="sticky bottom-0 left-0 w-full bg-gradient-to-t from-[#faf8ff] via-[#faf8ff] to-transparent pt-6 pb-6 mt-auto">
        <div className="relative space-y-2">
          {errorMsg && (
            <div className="text-red-500 text-sm font-bold flex items-center gap-1.5 px-4 animate-in fade-in slide-in-from-bottom-2">
              <AlertCircle className="w-4 h-4" /> {errorMsg}
            </div>
          )}
          <div className="relative">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
              placeholder={`Ask a math concept... (${COST_PER_PROMPT} 💎)`}
              className="w-full bg-white border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded-full py-4 pl-6 pr-24 text-[15px] placeholder-slate-400 shadow-sm transition-all"
            />
            <div className="absolute right-2 top-2 flex items-center gap-2 text-xs font-bold text-slate-400">
              <span className="hidden sm:inline-block">{COST_PER_PROMPT} 💎</span>
              <button 
                onClick={handleAsk}
                disabled={deducting || !prompt.trim()}
                className={`w-10 h-10 ${gems >= COST_PER_PROMPT ? 'bg-indigo-600' : 'bg-slate-300'} text-white rounded-full flex items-center justify-center shadow-md active:scale-90 transition-transform hover:bg-indigo-700 disabled:opacity-50`}
              >
                {deducting ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowUp className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
