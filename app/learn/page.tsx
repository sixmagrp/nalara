import Link from 'next/link';
import { Sigma, Triangle, TrendingUp, GitMerge, Shapes, Grid3X3, Lock, ArrowLeft } from 'lucide-react';

export default function LearnPage() {
  return (
    <div className="min-h-screen bg-[#faf8ff] pb-24 font-sans">
      {/* Header */}
      <header className="sticky top-0 bg-[#faf8ff]/90 backdrop-blur-md z-50 px-6 py-4 flex items-center justify-between max-w-md mx-auto">
        <Link href="/dashboard" className="p-2 -ml-2 text-[#131b2e] hover:bg-[#f2f3ff] rounded-full transition-colors active:scale-90 group">
          <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
        </Link>
        <h1 className="text-lg font-bold text-[#131b2e]">Learning Path</h1>
        <div className="w-8 h-8" /> {/* Spacer */}
      </header>

      <main className="px-6 max-w-md mx-auto pt-2 space-y-8">
        <div className="mb-10">
          <h1 className="text-[3.5rem] font-black tracking-tighter text-[#131b2e] mb-4 leading-[1.1]">
            Learning<br />Path
          </h1>
          <p className="text-[#464554] text-lg leading-relaxed">
            Welcome to your intellectual sanctuary. Progress through these modules to achieve mathematical mastery.
          </p>
        </div>

        <div className="space-y-6">
          {/* Module 01 */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-full bg-[#f2f3ff] flex items-center justify-center">
                <Sigma className="w-6 h-6 text-[#2a14b4]" />
              </div>
              <span className="text-xs font-bold tracking-widest text-[#464554] uppercase">Module 01</span>
            </div>
            <h2 className="text-2xl font-black text-[#131b2e] mb-2">Foundational Algebra</h2>
            <p className="text-[#464554] text-sm leading-relaxed mb-8">The bedrock of mathematical reasoning and symbolic logic.</p>
            
            <div className="flex justify-between text-xs font-bold mb-2 text-[#464554]">
              <span>8 of 12 lessons</span>
              <span className="text-[#2a14b4]">66%</span>
            </div>
            <div className="flex gap-1.5 mb-8">
              <div className="h-1.5 flex-1 bg-[#2a14b4] rounded-full"></div>
              <div className="h-1.5 flex-1 bg-[#2a14b4] rounded-full"></div>
              <div className="h-1.5 flex-1 bg-[#e0e4ff] rounded-full"></div>
            </div>
            <Link href="/learn/calculus" className="block w-full bg-[#f2f3ff] text-[#2a14b4] text-center font-bold py-4 rounded-full hover:bg-[#e0e4ff] transition-colors active:scale-[0.98]">
              Start Learning
            </Link>
          </div>

          {/* Module 02 */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-full bg-[#f2f3ff] flex items-center justify-center">
                <Triangle className="w-6 h-6 text-[#2a14b4]" />
              </div>
              <span className="text-xs font-bold tracking-widest text-[#464554] uppercase">Module 02</span>
            </div>
            <h2 className="text-2xl font-black text-[#131b2e] mb-2">Trigonometric Functions</h2>
            <p className="text-[#464554] text-sm leading-relaxed mb-8">Exploring periodic relationships and circular motion.</p>
            
            <div className="flex justify-between text-xs font-bold mb-2 text-[#464554]">
              <span>4 of 10 lessons</span>
              <span className="text-[#2a14b4]">40%</span>
            </div>
            <div className="flex gap-1.5 mb-8">
              <div className="h-1.5 flex-1 bg-[#2a14b4] rounded-full"></div>
              <div className="h-1.5 flex-1 bg-[#e0e4ff] rounded-full"></div>
              <div className="h-1.5 flex-1 bg-[#e0e4ff] rounded-full"></div>
            </div>
            <Link href="/learn/calculus" className="block w-full bg-[#f2f3ff] text-[#2a14b4] text-center font-bold py-4 rounded-full hover:bg-[#e0e4ff] transition-colors active:scale-[0.98]">
              Start Learning
            </Link>
          </div>

          {/* Module 03 (Active / Weak) */}
          <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-[2.5rem] p-8 text-white shadow-[0_20px_40px_rgba(220,38,38,0.2)] relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs font-bold tracking-widest text-white/80 uppercase">Module 03</span>
            </div>
            <h2 className="text-2xl font-black mb-2">Differential Calculus</h2>
            <p className="text-white/80 text-sm leading-relaxed mb-8">Mastering the language of change and rates of flow.</p>
            
            <div className="mb-8">
              <div className="flex justify-between text-xs font-bold mb-2">
                <span className="text-red-200 flex items-center gap-1">Most Weak Topic</span>
                <span>0%</span>
              </div>
              <div className="flex gap-1.5">
                <div className="h-1.5 flex-1 bg-white/30 rounded-full"></div>
                <div className="h-1.5 flex-1 bg-white/30 rounded-full"></div>
                <div className="h-1.5 flex-1 bg-white/30 rounded-full"></div>
                <div className="h-1.5 flex-1 bg-white/30 rounded-full"></div>
              </div>
            </div>
            
            <Link href="/learn/calculus" className="block w-full bg-white text-red-700 text-center font-bold py-4 rounded-full hover:bg-red-50 transition-colors active:scale-[0.98]">
              Start Learning
            </Link>
          </div>

          {/* Module 04 (Unlocked) */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-full bg-[#f2f3ff] flex items-center justify-center">
                <GitMerge className="w-6 h-6 text-[#2a14b4]" />
              </div>
              <span className="text-xs font-bold tracking-widest text-[#464554] uppercase">Module 04</span>
            </div>
            <h2 className="text-2xl font-black text-[#131b2e] mb-2">Integral Calculus</h2>
            <p className="text-[#464554] text-sm leading-relaxed mb-8">The accumulation of quantities and finding areas under curves.</p>
            
            <div className="flex justify-between text-xs font-bold mb-2 text-[#464554]">
              <span>0 of 10 lessons</span>
              <span className="text-[#2a14b4]">0%</span>
            </div>
            <div className="flex gap-1.5 mb-8">
              <div className="h-1.5 flex-1 bg-[#e0e4ff] rounded-full"></div>
              <div className="h-1.5 flex-1 bg-[#e0e4ff] rounded-full"></div>
            </div>
            <Link href="/learn/calculus" className="block w-full bg-[#f2f3ff] text-[#2a14b4] text-center font-bold py-4 rounded-full hover:bg-[#e0e4ff] transition-colors active:scale-[0.98]">
              Start Learning
            </Link>
          </div>

          {/* Module 05 (Completed) */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-full bg-[#f2f3ff] flex items-center justify-center">
                <Shapes className="w-6 h-6 text-[#2a14b4]" />
              </div>
              <span className="text-xs font-bold tracking-widest text-[#464554] uppercase">Module 05</span>
            </div>
            <h2 className="text-2xl font-black text-[#131b2e] mb-2">Euclidean Geometry</h2>
            <p className="text-[#464554] text-sm leading-relaxed mb-8">The logical structure of space, points, and planes.</p>
            
            <div className="flex justify-between text-xs font-bold mb-2 text-[#464554]">
              <span>12 of 12 completed</span>
              <span className="text-[#2a14b4]">Success</span>
            </div>
            <div className="flex gap-1.5 mb-8">
              <div className="h-1.5 flex-1 bg-[#2a14b4] rounded-full"></div>
            </div>
            <Link href="/learn/calculus" className="block w-full bg-[#f2f3ff] text-[#2a14b4] text-center font-bold py-4 rounded-full hover:bg-[#e0e4ff] transition-colors active:scale-[0.98]">
              Review Material
            </Link>
          </div>
          
          {/* Module 06 */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-full bg-[#f2f3ff] flex items-center justify-center">
                <Grid3X3 className="w-6 h-6 text-[#2a14b4]" />
              </div>
              <span className="text-xs font-bold tracking-widest text-[#464554] uppercase">Module 06</span>
            </div>
            <h2 className="text-2xl font-black text-[#131b2e] mb-2">Matrix Algebra</h2>
            <p className="text-[#464554] text-sm leading-relaxed mb-8">Linear transformations and multidimensional systems.</p>
            
            <div className="flex justify-between text-xs font-bold mb-2 text-[#464554]">
              <span>3 of 15 lessons</span>
              <span className="text-[#2a14b4]">20%</span>
            </div>
            <div className="flex gap-1.5 mb-8">
              <div className="h-1.5 flex-1 bg-[#2a14b4] rounded-full"></div>
              <div className="h-1.5 flex-1 bg-[#e0e4ff] rounded-full"></div>
              <div className="h-1.5 flex-1 bg-[#e0e4ff] rounded-full"></div>
              <div className="h-1.5 flex-1 bg-[#e0e4ff] rounded-full"></div>
            </div>
            <Link href="/learn/calculus" className="block w-full bg-[#f2f3ff] text-[#2a14b4] text-center font-bold py-4 rounded-full hover:bg-[#e0e4ff] transition-colors active:scale-[0.98]">
              Start Learning
            </Link>
          </div>

        </div>
      </main>
    </div>
  );
}
