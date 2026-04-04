"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Lightbulb, CheckCircle2, ArrowRight, Play, X, Check } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { doc, onSnapshot, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { MODULES, Lesson } from '@/lib/modules';
import MathRenderer from '@/components/MathRenderer';
import { handleFirestoreError, OperationType } from '@/lib/firestore-utils';

export default function ModuleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const moduleId = params.moduleId as string;
  const moduleData = MODULES.find(m => m.id === moduleId);

  const [selectedVideo, setSelectedVideo] = useState<Lesson | null>(null);
  const { user } = useAuth();
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [proficiency, setProficiency] = useState(0);

  useEffect(() => {
    if (!moduleData) {
      router.push('/learn');
      return;
    }
  }, [moduleData, router]);

  useEffect(() => {
    if (!user || !moduleData) return;

    const unsubscribe = onSnapshot(doc(db, "users", user.uid), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        const completed = data.completedLessons?.[moduleId] || [];
        setCompletedLessons(completed);
        
        // Calculate proficiency based on completed lessons
        const calculatedProficiency = Math.round((completed.length / moduleData.totalLessons) * 100);
        setProficiency(calculatedProficiency);

        // Optional: Sync proficiency back to domainProficiency if needed
        // But for now we just display it
      }
    });

    return () => unsubscribe();
  }, [user, moduleData, moduleId]);

  const handleCompleteLesson = async (lessonId: number) => {
    if (!user || !moduleData) return;

    try {
      const userRef = doc(db, "users", user.uid);
      
      // Update completedLessons map
      await updateDoc(userRef, {
        [`completedLessons.${moduleId}`]: arrayUnion(lessonId)
      });

      // Update domainProficiency for this module's domain
      const newCompletedCount = completedLessons.includes(lessonId) 
        ? completedLessons.length 
        : completedLessons.length + 1;
      
      const newProficiency = Math.round((newCompletedCount / moduleData.totalLessons) * 100);
      
      await updateDoc(userRef, {
        [`domainProficiency.${moduleData.domainKey}`]: newProficiency
      });

      setSelectedVideo(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  if (!moduleData) return null;

  const displayName = user?.displayName || user?.email?.split('@')[0] || "Scholar";
  const avatarUrl = user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}&backgroundColor=131b2e`;

  return (
    <div className="min-h-screen bg-[#faf8ff] pb-24 font-sans">
      {/* Header */}
      <header className="sticky top-0 bg-[#faf8ff]/90 backdrop-blur-md z-50 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto w-full">
        <Link href="/learn" className="p-2 -ml-2 text-[#131b2e] hover:bg-[#f2f3ff] rounded-full transition-colors active:scale-90 group">
          <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
        </Link>
        <h1 className="text-lg font-bold text-[#131b2e]">Module Detail: {moduleData.title}</h1>
        <div className="w-8 h-8 rounded-full bg-[#131b2e] overflow-hidden border-2 border-white shadow-sm flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover opacity-80" />
        </div>
      </header>

      <main className="px-6 max-w-6xl mx-auto pt-6 space-y-10">
        {/* Title Section */}
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold tracking-widest text-[#2a14b4] uppercase mb-3">Core Curriculum</p>
          <h1 className="text-[3rem] md:text-[3.5rem] font-black tracking-tighter text-[#131b2e] leading-[1.1] mb-6">
            {moduleData.title.split(' ').slice(0, -1).join(' ')} <br /><span className="text-[#2a14b4]">{moduleData.title.split(' ').slice(-1)}</span>
          </h1>
          <p className="text-[#464554] text-lg leading-relaxed mb-8">
            {moduleData.description}
          </p>
          
          <div className="flex items-center gap-2 text-xs font-bold mb-3">
            <span className="text-[#2a14b4]">{proficiency}% Mastery</span>
            <span className="text-[#464554]">• {completedLessons.length} of {moduleData.totalLessons} units finished</span>
          </div>
          <div className="flex gap-1.5">
            {[...Array(moduleData.totalLessons)].map((_, i) => (
              <div 
                key={`progress-segment-${moduleId}-${i}`} 
                className={`h-1.5 flex-1 rounded-full ${i < completedLessons.length ? 'bg-[#2a14b4]' : 'bg-[#e0e4ff]'}`}
              ></div>
            ))}
          </div>
        </div>

        {/* Curriculum Path */}
        <div>
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-2xl font-black text-[#131b2e] mb-1">Curriculum Path</h2>
              <p className="text-[#464554] text-sm">Sequential video lessons for deep mastery.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {moduleData.lessons.map((lesson) => {
              const isCompleted = completedLessons.includes(lesson.id);
              return (
                <div 
                  key={`lesson-card-${moduleId}-${lesson.id}`}
                  onClick={() => setSelectedVideo(lesson)}
                  className="bg-white rounded-[2.5rem] overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.06)] group cursor-pointer active:scale-[0.98] transition-all"
                >
                  <div className="h-40 bg-slate-200 relative overflow-hidden flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://img.youtube.com/vi/${lesson.videoId}/maxresdefault.jpg`} alt={lesson.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors"></div>
                    <div className="relative w-12 h-12 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                      {isCompleted ? <Check className="w-6 h-6 text-white" /> : <Play className="w-5 h-5 fill-white" />}
                    </div>
                    <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-md">{lesson.duration}</div>
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-[#131b2e]">{lesson.title}</h3>
                      {isCompleted && <CheckCircle2 className="w-5 h-5 text-[#2a14b4] shrink-0" />}
                    </div>
                    <p className="text-[#464554] text-sm leading-relaxed mb-4 line-clamp-2">
                      <MathRenderer text={lesson.description} />
                    </p>
                    <div className="flex items-center gap-2 text-[#2a14b4] font-bold text-sm">
                      {isCompleted ? "Review Lesson" : "Watch Now"} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Video Popup Modal */}
      {selectedVideo && (
        <div className="fixed inset-0 z-[100] bg-[#131b2e]/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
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
            <div className="p-8">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-2xl font-black text-[#131b2e]">{selectedVideo.title}</h3>
                  <p className="text-[#464554] text-sm leading-relaxed">
                    Module {moduleId} • Lesson {selectedVideo.id}
                  </p>
                </div>
                {completedLessons.includes(selectedVideo.id) ? (
                  <div className="flex items-center gap-2 text-green-600 font-bold bg-green-50 px-4 py-2 rounded-full">
                    <CheckCircle2 className="w-5 h-5" /> Completed
                  </div>
                ) : (
                  <button 
                    onClick={() => handleCompleteLesson(selectedVideo.id)}
                    className="bg-[#2a14b4] text-white font-bold px-6 py-2 rounded-full hover:bg-[#1e0e8c] transition-colors flex items-center gap-2"
                  >
                    Mark as Complete
                  </button>
                )}
              </div>
              <p className="text-[#464554] text-sm leading-relaxed mb-6">
                <MathRenderer text={selectedVideo.description} />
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
