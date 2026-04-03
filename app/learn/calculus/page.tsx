/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Lightbulb, CheckCircle2, ArrowRight, Play, Pause, X, User } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';

export default function CalculusModulePage() {
  const [selectedVideo, setSelectedVideo] = useState<{title: string, image: string} | null>(null);
  const { user } = useAuth();

  const handlePause = () => {
    window.location.href = 'https://youtube.com';
  };

  const displayName = user?.displayName || user?.email?.split('@')[0] || "Scholar";
  const avatarUrl = user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}&backgroundColor=131b2e`;

  return (
    <div className="min-h-screen bg-[#faf8ff] pb-24 font-sans">
      {/* Header */}
      <header className="sticky top-0 bg-[#faf8ff]/90 backdrop-blur-md z-50 px-6 py-4 flex items-center justify-between max-w-md mx-auto">
        <Link href="/learn" className="p-2 -ml-2 text-[#131b2e] hover:bg-[#f2f3ff] rounded-full transition-colors active:scale-90 group">
          <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
        </Link>
        <h1 className="text-lg font-bold text-[#131b2e]">Module Detail: Calculus</h1>
        <div className="w-8 h-8 rounded-full bg-[#131b2e] overflow-hidden border-2 border-white shadow-sm flex items-center justify-center">
          {user?.photoURL ? (
             <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover opacity-80" />
          ) : (
             <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover opacity-80" />
          )}
        </div>
      </header>

      <main className="px-6 max-w-md mx-auto pt-6 space-y-10">
        {/* Title Section */}
        <div>
          <p className="text-[10px] font-bold tracking-widest text-[#2a14b4] uppercase mb-3">Core Curriculum</p>
          <h1 className="text-[3.5rem] font-black tracking-tighter text-[#131b2e] leading-[1.1] mb-6">
            Differential <br /><span className="text-[#2a14b4]">Calculus</span>
          </h1>
          <p className="text-[#464554] text-lg leading-relaxed mb-8">
            Master the mathematics of change. This module bridges the gap between static algebra and dynamic systems, providing the foundational tools for physics, engineering, and advanced analysis.
          </p>
          
          <div className="flex items-center gap-2 text-xs font-bold mb-3">
            <span className="text-[#2a14b4]">65% Mastery</span>
            <span className="text-[#464554]">• 4 of 6 units finished</span>
          </div>
          <div className="flex gap-1.5">
            <div className="h-1.5 flex-1 bg-[#2a14b4] rounded-full"></div>
            <div className="h-1.5 flex-1 bg-[#2a14b4] rounded-full"></div>
            <div className="h-1.5 flex-1 bg-[#2a14b4] rounded-full"></div>
            <div className="h-1.5 flex-1 bg-[#2a14b4] rounded-full"></div>
            <div className="h-1.5 flex-1 bg-[#e0e4ff] rounded-full"></div>
            <div className="h-1.5 flex-1 bg-[#e0e4ff] rounded-full"></div>
          </div>
        </div>

        {/* Thinking Notes */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
          <h3 className="text-xl font-bold flex items-center gap-3 mb-6 text-[#131b2e]">
            <Lightbulb className="w-6 h-6 text-[#2a14b4]" /> Thinking Notes
          </h3>
          <div className="space-y-6">
            <div className="flex gap-4">
              <span className="text-[#2a14b4] font-black text-lg opacity-50">01</span>
              <p className="text-[#464554] text-sm leading-relaxed">The derivative is not just a formula; it&apos;s the instantaneous slope of a curve at a single point.</p>
            </div>
            <div className="flex gap-4">
              <span className="text-[#2a14b4] font-black text-lg opacity-50">02</span>
              <p className="text-[#464554] text-sm leading-relaxed">Limits allow us to explore values that are &quot;almost&quot; at a point without ever truly touching it.</p>
            </div>
            <div className="flex gap-4">
              <span className="text-[#2a14b4] font-black text-lg opacity-50">03</span>
              <p className="text-[#464554] text-sm leading-relaxed">Continuity is the lack of &quot;jumps&quot;—it&apos;s the mathematical definition of a smooth journey.</p>
            </div>
          </div>
        </div>

        {/* Curriculum Path */}
        <div>
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-2xl font-black text-[#131b2e] mb-1">Curriculum Path</h2>
              <p className="text-[#464554] text-sm">Sequential video lessons for deep mastery.</p>
            </div>
            <Link href="#" className="text-[#2a14b4] text-sm font-bold flex items-center gap-1 hover:underline">
              View full syllabus <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-6">
            {/* Lesson 1 */}
            <div 
              onClick={() => setSelectedVideo({ title: 'Limits and Continuity', image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop' })}
              className="bg-white rounded-[2.5rem] overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.06)] group cursor-pointer active:scale-[0.98] transition-all"
            >
              <div className="h-40 bg-slate-200 relative overflow-hidden flex items-center justify-center">
                <img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop" alt="Abstract Math" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors"></div>
                <div className="relative w-12 h-12 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 fill-white" />
                </div>
                <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-md">12:45</div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-[#131b2e]">Limits and Continuity</h3>
                  <CheckCircle2 className="w-5 h-5 text-[#2a14b4] shrink-0" />
                </div>
                <p className="text-[#464554] text-sm leading-relaxed mb-4 line-clamp-2">Introduction to the fundamental concept of approaching a value and the definition of a continuous function.</p>
                <span className="text-[10px] font-bold tracking-widest text-[#464554] uppercase">Completed</span>
              </div>
            </div>

            {/* Lesson 2 */}
            <div 
              onClick={() => setSelectedVideo({ title: 'The Derivative as a Rate of Change', image: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?q=80&w=2670&auto=format&fit=crop' })}
              className="bg-white rounded-[2.5rem] overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.06)] ring-2 ring-[#2a14b4] group cursor-pointer relative active:scale-[0.98] transition-all"
            >
              <div className="h-40 bg-slate-200 relative overflow-hidden flex items-center justify-center">
                <img src="https://images.unsplash.com/photo-1509228468518-180dd4864904?q=80&w=2670&auto=format&fit=crop" alt="Stairs" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors"></div>
                <div className="relative w-12 h-12 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 fill-white" />
                </div>
                <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-md">18:20</div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-[#131b2e] pr-4">The Derivative as a Rate of Change</h3>
                  <span className="bg-[#2a14b4] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shrink-0">Next</span>
                </div>
                <p className="text-[#464554] text-sm leading-relaxed mb-6 line-clamp-2">Transitioning from average velocity to instantaneous velocity through the formal definition of the derivative.</p>
                <div className="flex items-center gap-2 text-[#2a14b4] font-bold text-sm">
                  Watch Now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>

            {/* Lesson 3 (Unlocked now) */}
            <div 
              onClick={() => setSelectedVideo({ title: 'Rules of Differentiation', image: 'https://images.unsplash.com/photo-1633412802994-5c058f151b66?q=80&w=2000&auto=format&fit=crop' })}
              className="bg-white rounded-[2.5rem] overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.06)] group cursor-pointer active:scale-[0.98] transition-all"
            >
              <div className="h-40 bg-slate-200 relative overflow-hidden flex items-center justify-center">
                <img src="https://images.unsplash.com/photo-1633412802994-5c058f151b66?q=80&w=2000&auto=format&fit=crop" alt="Crystal" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors"></div>
                <div className="relative w-12 h-12 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 fill-white" />
                </div>
                <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-md">15:10</div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-[#131b2e]">Rules of Differentiation</h3>
                </div>
                <p className="text-[#464554] text-sm leading-relaxed mb-4 line-clamp-2">Mastering the Power Rule, Product Rule, and Quotient Rule for efficient problem solving.</p>
                <div className="flex items-center gap-2 text-[#2a14b4] font-bold text-sm">
                  Watch Now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mastery Challenge */}
        <div className="bg-white rounded-[3rem] p-10 text-center shadow-[0_20px_40px_rgba(19,27,46,0.06)] mt-12">
          <h2 className="text-[2.5rem] font-black text-[#131b2e] leading-tight mb-4">Mastery<br />Challenge</h2>
          <p className="text-[#464554] text-sm leading-relaxed mb-8 max-w-[250px] mx-auto">
            Ready to apply what you&apos;ve learned? Step into the workspace for an interactive derivation exercise.
          </p>
          <button className="w-full bg-gradient-to-br from-[#2a14b4] to-[#4338ca] text-white font-bold py-5 rounded-full mb-4 shadow-[0_20px_40px_rgba(42,20,180,0.2)] hover:opacity-90 active:scale-[0.98] transition-all">
            Start Session
          </button>
          <button className="w-full font-bold py-5 rounded-full text-[#131b2e] hover:bg-[#f2f3ff] active:scale-[0.98] transition-all">
            Download Handouts
          </button>
        </div>
      </main>

      {/* Video Popup Modal */}
      {selectedVideo && (
        <div className="fixed inset-0 z-[100] bg-[#131b2e]/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="relative h-64 bg-black flex items-center justify-center group">
              <img src={selectedVideo.image} className="absolute inset-0 w-full h-full object-cover opacity-60" alt="Video thumbnail" />
              
              {/* Simulated Video Controls */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <button 
                  onClick={handlePause}
                  className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/30 transition-all hover:scale-110 active:scale-95 shadow-lg group-hover:bg-white/40"
                  title="Pause and go to YouTube"
                >
                  <Pause className="w-10 h-10 text-white fill-white" />
                </button>
              </div>

              <button 
                onClick={() => setSelectedVideo(null)} 
                className="absolute top-4 right-4 w-10 h-10 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/60 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Fake progress bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/20">
                <div className="h-full bg-[#2a14b4] w-1/3 relative">
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow"></div>
                </div>
              </div>
            </div>
            <div className="p-8 text-center">
              <h3 className="text-2xl font-black text-[#131b2e] mb-3">{selectedVideo.title}</h3>
              <p className="text-[#464554] text-sm leading-relaxed mb-6">
                You are currently watching this lesson. Click the pause button on the video player to be redirected to YouTube.
              </p>
              <button 
                onClick={() => setSelectedVideo(null)}
                className="w-full bg-[#f2f3ff] text-[#2a14b4] font-bold py-4 rounded-full hover:bg-[#e0e4ff] transition-colors active:scale-[0.98]"
              >
                Close Player
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
