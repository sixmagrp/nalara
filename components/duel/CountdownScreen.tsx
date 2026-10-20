import React, { useEffect, useState } from "react";
import { Flash } from "iconoir-react";
import Image from "next/image";

interface CountdownScreenProps {
  subtest: string;
  player1: any; // Simplified profile
  player2: any; // Simplified profile
  onCountdownComplete: () => void;
}

export default function CountdownScreen({
  subtest,
  player1,
  player2,
  onCountdownComplete,
}: CountdownScreenProps) {
  const [count, setCount] = useState(3);
  const [label, setLabel] = useState("3");
  const onCompleteRef = React.useRef(onCountdownComplete);
  useEffect(() => {
    onCompleteRef.current = onCountdownComplete;
  }, [onCountdownComplete]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCount((prev) => {
        if (prev === 3) {
          setLabel("2");
          return 2;
        } else if (prev === 2) {
          setLabel("1");
          return 1;
        } else if (prev === 1) {
          setLabel("GO!");
          return 0;
        } else {
          clearInterval(timer);
          onCompleteRef.current();
          return 0;
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);
  // Determine avatar and details
  const p1Name = player1?.displayName || "Scholar";
  const p1Avatar = player1?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p1Name}`;
  const p1Level = player1?.level || 1;

  const p2Name = player2?.displayName || "Opponent";
  const p2Avatar = player2?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p2Name}`;
  const p2Level = player2?.level || 1;

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-between py-12 px-6 overflow-hidden bg-[#131b2e] text-white font-sans">
      {/* Background Mesh Gradient */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(42,20,180,0.15)_0%,transparent_50%),radial-gradient(circle_at_80%_70%,rgba(105,36,0,0.1)_0%,transparent_50%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#131b2e] via-transparent to-[#131b2e]/50" />
      </div>

      {/* Top Header */}
      <div className="text-center space-y-2 z-10 animate-fade-in">
        <h1 className="text-3xl md:text-5xl font-black tracking-tight text-emerald-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.4)]">
          Lawan Ditemukan! ✓
        </h1>
        <p className="text-slate-400 font-bold tracking-widest uppercase text-xs md:text-sm">
          {subtest} · 10 Soal · 30 detik/soal
        </p>
      </div>

      {/* Matchup Card Area */}
      <div className="w-full max-w-4xl flex flex-col md:flex-row items-center justify-center gap-6 md:gap-0 z-10 my-4">
        {/* Player 1 Card (You) */}
        <div className="group relative w-full md:w-[45%] aspect-[4/5] md:aspect-[3/4] max-w-xs rounded-3xl overflow-hidden bg-gradient-to-br from-[#17452e] to-[#102519] border border-emerald-500/20 shadow-2xl p-6 flex flex-col items-center justify-center space-y-6">
          <div className="relative">
            <div className="absolute -inset-3 rounded-full border border-emerald-400/20 animate-ping" />
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-emerald-500 p-1 overflow-hidden bg-slate-900">
              <Image
                src={p1Avatar}
                alt={p1Name}
                width={128}
                height={128}
                className="w-full h-full object-cover rounded-full"
                unoptimized
              />
            </div>
            <div className="absolute -bottom-2 right-0 bg-white text-emerald-950 font-black px-3 py-1 rounded-full text-xs shadow-lg border border-emerald-200">
              Lv. {p1Level}
            </div>
          </div>
          <div className="text-center space-y-1">
            <span className="inline-block bg-emerald-500/20 text-emerald-200 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-widest">Kamu</span>
            <h2 className="text-2xl font-bold tracking-tight text-white">{p1Name}</h2>
          </div>
        </div>

        {/* VS Badge */}
        <div className="z-20 relative -my-6 md:my-0 md:-mx-8">
          <div className="flex items-center justify-center w-20 h-20 md:w-28 md:h-28 bg-slate-950 rounded-full shadow-[0_0_40px_rgba(16,185,129,0.25)] border-4 border-emerald-500 animate-pulse">
            <div className="flex flex-col items-center">
              <Flash className="w-5 h-5 text-emerald-300" strokeWidth={1.8} aria-hidden="true" />
              <span className="text-2xl md:text-4xl font-black italic tracking-tighter text-white">VS</span>
            </div>
          </div>
        </div>

        {/* Player 2 Card (Opponent) */}
        <div className="group relative w-full md:w-[45%] aspect-[4/5] md:aspect-[3/4] max-w-xs rounded-3xl overflow-hidden bg-gradient-to-br from-slate-800 to-slate-950 border border-slate-500/20 shadow-2xl p-6 flex flex-col items-center justify-center space-y-6">
          <div className="relative">
            <div className="absolute -inset-3 rounded-full border border-slate-400/20 animate-ping" />
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-slate-500 p-1 overflow-hidden bg-slate-900">
              <Image
                src={p2Avatar}
                alt={p2Name}
                width={128}
                height={128}
                className="w-full h-full object-cover rounded-full"
                unoptimized
              />
            </div>
            <div className="absolute -bottom-2 left-0 bg-white text-slate-900 font-black px-3 py-1 rounded-full text-xs shadow-lg border border-slate-300">
              Lv. {p2Level}
            </div>
          </div>
          <div className="text-center space-y-1">
            <span className="inline-block bg-white/10 text-slate-300 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-widest">Lawan</span>
            <h2 className="text-2xl font-bold tracking-tight text-white">{p2Name}</h2>
          </div>
        </div>
      </div>

      {/* Bottom Countdown Timer */}
      <div className="w-full max-w-lg flex flex-col items-center space-y-2 z-10">
        <p className="text-slate-400 font-bold tracking-widest uppercase text-xs">
          Pertandingan dimulai dalam
        </p>
        <div className="h-28 flex items-center justify-center">
          <span className="text-7xl md:text-8xl font-black italic text-emerald-300 animate-bounce tracking-tighter">
            {label}
          </span>
        </div>
      </div>

      {/* Progress Bar (Runs during countdown) */}
      <div className="fixed bottom-0 left-0 w-full h-2 bg-slate-900 overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-emerald-700 via-emerald-400 to-emerald-200 transition-all duration-[3000ms] ease-linear"
          style={{ width: count === 3 ? "0%" : count === 2 ? "33%" : count === 1 ? "66%" : "100%" }}
        />
      </div>
    </div>
  );
}
