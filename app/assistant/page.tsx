"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import {
  BrainCircuit,
  Lightbulb,
  Sparkles,
  ArrowRight,
  ArrowUp,
  ChevronRight,
} from "lucide-react";

export default function AssistantPage() {
  const [showHint, setShowHint] = useState(false);

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-4rem)]">
      <section className="mb-6 shrink-0">
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-2">
          AI Tutor
        </h2>
        <p className="text-slate-500 text-sm leading-relaxed max-w-md">
          Master calculus and algebra through guided discovery. Ask a concept to
          begin.
        </p>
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
            <button className="bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm text-slate-700 p-4 rounded-2xl text-left text-sm font-medium transition-all flex items-center justify-between group">
              <span>Explain the Chain Rule visually</span>
              <ChevronRight className="w-5 h-5 text-indigo-400 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm text-slate-700 p-4 rounded-2xl text-left text-sm font-medium transition-all flex items-center justify-between group">
              <span>Why does the derivative of a constant equal zero?</span>
              <ChevronRight className="w-5 h-5 text-indigo-400 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="absolute bottom-24 md:bottom-6 left-0 w-full px-6 md:px-0 md:relative md:bottom-0 bg-gradient-to-t from-[#faf8ff] via-[#faf8ff] to-transparent pt-6 pb-2">
        <div className="relative max-w-3xl mx-auto">
          <input
            type="text"
            placeholder="Ask a math concept..."
            className="w-full bg-white border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded-full py-4 pl-6 pr-14 text-[15px] placeholder-slate-400 shadow-sm transition-all"
          />
          <button className="absolute right-2 top-2 w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-md active:scale-90 transition-transform hover:bg-indigo-700">
            <ArrowUp className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
