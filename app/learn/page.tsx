"use client";

import Link from 'next/link';
import { Sigma, Triangle, TrendingUp, GitMerge, Shapes, Grid3X3, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { MODULES, ModuleData } from '@/lib/modules';
import MathRenderer from '@/components/MathRenderer';

export default function LearnPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [domainProficiency, setDomainProficiency] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = onSnapshot(doc(db, "users", user.uid), (doc) => {
      if (doc.exists()) {
        setDomainProficiency(doc.data().domainProficiency || {});
      }
    });

    return () => unsubscribe();
  }, [user]);

  if (authLoading || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#faf8ff] pb-24 font-sans">
      {/* Header */}
      <header className="sticky top-0 bg-[#faf8ff]/90 backdrop-blur-md z-50 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto w-full">
        <Link href="/dashboard" className="p-2 -ml-2 text-[#131b2e] hover:bg-[#f2f3ff] rounded-full transition-colors active:scale-90 group">
          <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
        </Link>
        <h1 className="text-lg font-bold text-[#131b2e]">Learning Path</h1>
        <div className="w-8 h-8" /> {/* Spacer */}
      </header>

      <main className="px-6 max-w-6xl mx-auto pt-2 pb-12">
        <div className="mb-10 max-w-2xl">
          <h1 className="text-[3.5rem] md:text-[4.5rem] font-black tracking-tighter text-[#131b2e] mb-4 leading-[1.1]">
            Learning<br />Path
          </h1>
          <p className="text-[#464554] text-lg md:text-xl leading-relaxed">
            Welcome to your intellectual sanctuary. Progress through these modules to achieve mathematical mastery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MODULES.map((module: ModuleData) => {
            const proficiency = domainProficiency[module.domainKey] || 0;
            const completedLessons = Math.floor((proficiency / 100) * module.totalLessons);
            const Icon = module.icon;
            
            if (module.color === "red") {
              return (
                <div key={module.id} className="bg-gradient-to-br from-red-600 to-red-800 rounded-[2.5rem] p-8 text-white shadow-[0_20px_40px_rgba(220,38,38,0.2)] relative overflow-hidden">
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs font-bold tracking-widest text-white/80 uppercase">Module {module.id}</span>
                  </div>
                  <h2 className="text-2xl font-black mb-2">{module.title}</h2>
                  <p className="text-white/80 text-sm leading-relaxed mb-8">
                    <MathRenderer text={module.description} />
                  </p>
                  
                  <div className="mb-8">
                    <div className="flex justify-between text-xs font-bold mb-2">
                      <span className="text-red-200 flex items-center gap-1">Current Progress</span>
                      <span>{proficiency}%</span>
                    </div>
                    <div className="flex gap-1.5">
                      {[...Array(module.totalLessons)].map((_, i) => (
                        <div 
                          key={`progress-${module.id}-${i}`} 
                          className={`h-1.5 flex-1 rounded-full ${i < completedLessons ? 'bg-white' : 'bg-white/30'}`}
                        ></div>
                      ))}
                    </div>
                  </div>
                  
                  <Link href={`/learn/${module.id}`} className="block w-full bg-white text-red-700 text-center font-bold py-4 rounded-full hover:bg-red-50 transition-colors active:scale-[0.98]">
                    Start Learning
                  </Link>
                </div>
              );
            }

            return (
              <div key={module.id} className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 rounded-full bg-[#f2f3ff] flex items-center justify-center">
                    <Icon className="w-6 h-6 text-[#2a14b4]" />
                  </div>
                  <span className="text-xs font-bold tracking-widest text-[#464554] uppercase">Module {module.id}</span>
                </div>
                <h2 className="text-2xl font-black text-[#131b2e] mb-2">{module.title}</h2>
                <p className="text-[#464554] text-sm leading-relaxed mb-8">
                  <MathRenderer text={module.description} />
                </p>
                
                <div className="flex justify-between text-xs font-bold mb-2 text-[#464554]">
                  <span>{completedLessons} of {module.totalLessons} lessons</span>
                  <span className="text-[#2a14b4]">{proficiency}%</span>
                </div>
                <div className="flex gap-1.5 mb-8">
                  {[...Array(module.totalLessons)].map((_, i) => (
                    <div 
                      key={`progress-${module.id}-${i}`} 
                      className={`h-1.5 flex-1 rounded-full ${i < completedLessons ? 'bg-[#2a14b4]' : 'bg-[#e0e4ff]'}`}
                    ></div>
                  ))}
                </div>
                <Link href={`/learn/${module.id}`} className="block w-full bg-[#f2f3ff] text-[#2a14b4] text-center font-bold py-4 rounded-full hover:bg-[#e0e4ff] transition-colors active:scale-[0.98]">
                  Start Learning
                </Link>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
