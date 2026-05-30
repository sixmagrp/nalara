"use client";

import Link from 'next/link';
import { Sigma, Triangle, TrendingUp, GitMerge, Shapes, Grid3X3, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MODULES, ModuleData } from '@/lib/modules';
import MathRenderer from '@/components/MathRenderer';

// Skeleton Component for better UX during loading
function LearnPageSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-10 font-sans flex flex-col">
      <div className="w-full flex-grow">
        <div className="mb-10 max-w-2xl">
          <div className="w-64 h-16 md:h-20 bg-gray-200 rounded-lg animate-pulse mb-4" />
          <div className="w-full h-16 bg-gray-200 rounded-lg animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-[22rem] bg-gray-200 rounded-[2.5rem] animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}

// Extracted Module Card Component to keep the main page clean
function ModuleCard({
  module,
  proficiency,
  index
}: {
  module: ModuleData;
  proficiency: number;
  index: number;
}) {
  const completedLessons = Math.floor((proficiency / 100) * module.totalLessons);
  const Icon = module.icon;
  
  // Dynamic Call-To-Action Text
  const buttonText = proficiency === 0 ? "Start Learning"
                   : proficiency === 100 ? "Review Module"
                   : "Continue Learning";

  // Shared fade-in animation style (simulated with Tailwind 3.4+ animate-in if configured,
  // or a custom setup. We use inline delay to stagger)
  const animStyle = { animationDelay: `${index * 120}ms`, animationFillMode: 'both' };
  const animClasses = "animate-in fade-in slide-in-from-bottom-4 duration-700";

  if (module.status === "featured") {
    return (
      <div 
        className={`bg-gradient-to-br from-[#22C55E] to-[#16A34A] rounded-[2.5rem] p-8 text-white shadow-[0_20px_40px_rgba(34,197,94,0.25)] relative overflow-hidden ${animClasses}`}
        style={animStyle}
      >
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
            <span className="text-green-200 flex items-center gap-1">Current Progress</span>
            <span>{proficiency}%</span>
          </div>
          <div className="flex gap-1.5">
            {[...Array(module.totalLessons)].map((_, i) => (
              <div 
                key={`progress-${module.id}-${i}`} 
                className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ease-in-out ${i < completedLessons ? 'bg-white' : 'bg-white/30'}`}
              ></div>
            ))}
          </div>
        </div>
        
        <Link href={`/learn/${module.id}`} className="block w-full bg-white text-[#16A34A] text-center font-bold py-4 rounded-full hover:bg-[#DCFCE7] transition-colors active:scale-[0.98]">
          {buttonText}
        </Link>
      </div>
    );
  }

  return (
    <div 
      className={`bg-white rounded-[2.5rem] p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)] ${animClasses}`}
      style={animStyle}
    >
      <div className="flex justify-between items-start mb-6">
        <div className="w-12 h-12 rounded-full bg-[#DCFCE7] flex items-center justify-center">
          <Icon className="w-6 h-6 text-[#22C55E]" />
        </div>
        <span className="text-xs font-bold tracking-widest text-[#4B6B57] uppercase">Module {module.id}</span>
      </div>
      <h2 className="text-2xl font-black text-[#0D1F15] mb-2">{module.title}</h2>
      <p className="text-[#4B6B57] text-sm leading-relaxed mb-8">
        <MathRenderer text={module.description} />
      </p>
      
      <div className="flex justify-between text-xs font-bold mb-2 text-[#4B6B57]">
        <span>{completedLessons} of {module.totalLessons} lessons</span>
        <span className="text-[#22C55E]">{proficiency}%</span>
      </div>
      <div className="flex gap-1.5 mb-8">
        {[...Array(module.totalLessons)].map((_, i) => (
          <div
            key={`progress-${module.id}-${i}`}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ease-in-out ${i < completedLessons ? 'bg-[#22C55E]' : 'bg-[#E2F0E8]'}`}
          ></div>
        ))}
      </div>
      <Link href={`/learn/${module.id}`} className="block w-full bg-[#DCFCE7] text-[#22C55E] text-center font-bold py-4 rounded-full hover:bg-[#bbf7d0] transition-colors active:scale-[0.98]">
        {buttonText}
      </Link>
    </div>
  );
}

export default function LearnPage() {
  const { user, metadata, loading: authLoading } = useAuth();
  const router = useRouter();
  const domainProficiency = metadata?.domainProficiency || {};

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  // Use Skeleton Loader instead of returning null for a smooth UX
  if (authLoading || !user) {
    return <LearnPageSkeleton />;
  }

  return (
    <div className="w-full max-w-[1240px] mx-auto px-6 py-10 md:px-10 lg:py-14 space-y-10 font-sans">
      <section className="mb-10 max-w-2xl">
        <p className="text-xs font-black tracking-[0.2em] text-[#22C55E] uppercase mb-2">Curriculum</p>
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-tight">
          Learning Path
        </h1>
        <p className="text-slate-500 font-medium mt-3 max-w-md leading-relaxed">
          Welcome to your intellectual sanctuary. Progress through these modules to achieve mathematical mastery.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MODULES.map((module: ModuleData, index: number) => (
          <ModuleCard
            key={module.id}
            module={module}
            proficiency={domainProficiency[module.domainKey] || 0}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}
