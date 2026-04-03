"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Lightbulb, CheckCircle2, ArrowRight, Play, X } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function CalculusModulePage() {
  const [selectedVideo, setSelectedVideo] = useState<{title: string, videoId: string} | null>(null);
  const { user } = useAuth();
  const [proficiency, setProficiency] = useState(0);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = onSnapshot(doc(db, "users", user.uid), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setProficiency(data.domainProficiency?.Calculus || 0);
      }
    });

    return () => unsubscribe();
  }, [user]);

  const displayName = user?.displayName || user?.email?.split('@')[0] || "Scholar";
  const avatarUrl = user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}&backgroundColor=131b2e`;

  const lessons = [
    { id: 1, title: 'Limits and Continuity', videoId: 'NB7WuqWzDhw', duration: '12:45', description: 'Introduction to the fundamental concept of approaching a value and the definition of a continuous function.' },
    { id: 2, title: 'The Derivative as a Rate of Change', videoId: 'NB7WuqWzDhw', duration: '18:20', description: 'Transitioning from average velocity to instantaneous velocity through the formal definition of the derivative.' },
    { id: 3, title: 'Rules of Differentiation', videoId: 'NB7WuqWzDhw', duration: '15:10', description: 'Mastering the Power Rule, Product Rule, and Quotient Rule for efficient problem solving.' },
  ];

  return (
    <div className="min-h-screen bg-[#faf8ff] pb-24 font-sans">
      {/* Header */}
      <header className="sticky top-0 bg-[#faf8ff]/90 backdrop-blur-md z-50 px-6 py-4 flex items-center justify-between max-w-md mx-auto">
        <Link href="/learn" className="p-2 -ml-2 text-[#131b2e] hover:bg-[#f2f3ff] rounded-full transition-colors active:scale-90 group">
          <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
        </Link>
        <h1 className="text-lg font-bold text-[#131b2e]">Module Detail: Calculus</h1>
        <div className="w-8 h-8 rounded-full bg-[#131b2e] overflow-hidden border-2 border-white shadow-sm flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover opacity-80" />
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
            <span className="text-[#2a14b4]">{proficiency}% Mastery</span>
            <span className="text-[#464554]">• {Math.floor((proficiency/100) * 6)} of 6 units finished</span>
          </div>
          <div className="flex gap-1.5">
            {[...Array(6)].map((_, i) => (
              <div 
                key={i} 
                className={`h-1.5 flex-1 rounded-full ${i < (proficiency / 16.6) ? 'bg-[#2a14b4]' : 'bg-[#e0e4ff]'}`}
              ></div>
            ))}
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
            {lessons.map((lesson) => (
              <div 
                key={lesson.id}
                onClick={() => setSelectedVideo({ title: lesson.title, videoId: lesson.videoId })}
                className="bg-white rounded-[2.5rem] overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.06)] group cursor-pointer active:scale-[0.98] transition-all"
              >
                <div className="h-40 bg-slate-200 relative overflow-hidden flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`https://img.youtube.com/vi/${lesson.videoId}/maxresdefault.jpg`} alt={lesson.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors"></div>
                  <div className="relative w-12 h-12 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 fill-white" />
                  </div>
                  <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-md">{lesson.duration}</div>
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-[#131b2e]">{lesson.title}</h3>
                    {proficiency > (lesson.id * 20) && <CheckCircle2 className="w-5 h-5 text-[#2a14b4] shrink-0" />}
                  </div>
                  <p className="text-[#464554] text-sm leading-relaxed mb-4 line-clamp-2">{lesson.description}</p>
                  <div className="flex items-center gap-2 text-[#2a14b4] font-bold text-sm">
                    Watch Now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mastery Challenge */}
        <div className="bg-white rounded-[3rem] p-10 text-center shadow-[0_20px_40px_rgba(19,27,46,0.06)] mt-12">
          <h2 className="text-[2.5rem] font-black text-[#131b2e] leading-tight mb-4">Mastery<br />Challenge</h2>
          <p className="text-[#464554] text-sm leading-relaxed mb-8 max-w-[250px] mx-auto">
            Ready to apply what you&apos;ve learned? Step into the workspace for an interactive derivation exercise.
          </p>
          <Link href="/practice" className="block w-full bg-gradient-to-br from-[#2a14b4] to-[#4338ca] text-white font-bold py-5 rounded-full mb-4 shadow-[0_20px_40_rgba(42,20,180,0.2)] hover:opacity-90 active:scale-[0.98] transition-all">
            Start Session
          </Link>
          <button className="w-full font-bold py-5 rounded-full text-[#131b2e] hover:bg-[#f2f3ff] active:scale-[0.98] transition-all">
            Download Handouts
          </button>
        </div>
      </main>

      {/* Video Popup Modal */}
      {selectedVideo && (
        <div className="fixed inset-0 z-[100] bg-[#131b2e]/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="relative aspect-video bg-black">
              <iframe 
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${selectedVideo.videoId}?autoplay=1`}
                title={selectedVideo.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              ></iframe>

              <button 
                onClick={() => setSelectedVideo(null)} 
                className="absolute -top-12 right-0 w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-8 text-center">
              <h3 className="text-2xl font-black text-[#131b2e] mb-3">{selectedVideo.title}</h3>
              <p className="text-[#464554] text-sm leading-relaxed mb-6">
                Master this concept through our deep-dive video lesson. Focus on the underlying logic and proof structures.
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
