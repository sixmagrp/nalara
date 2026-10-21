import React, { useEffect, useState } from "react";
import { X, HelpCircle } from "lucide-react";
import { Swords } from "lucide-react";
import Image from "next/image";

interface WaitingScreenProps {
  subtest: string;
  userProfile: any;
  onCancel: () => void;
}

export default function WaitingScreen({
  subtest,
  userProfile,
  onCancel,
}: WaitingScreenProps) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const secs = (totalSeconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const displayName = userProfile?.display_name || userProfile?.displayName || "Scholar";
  const userAvatar = userProfile?.photo_url || userProfile?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}`;
  const userLevel = userProfile?.current_level || userProfile?.currentLevel || 1;

  return (
    <div className="fixed inset-0 z-[120] flex flex-col items-center justify-between overflow-y-auto overscroll-contain px-5 py-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-10 lg:py-12 bg-gradient-to-br from-[#102519] via-[#183b29] to-[#102519] text-white font-sans">
      {/* Ambient Radial Glows */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0 opacity-30">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-emerald-600 blur-[160px] rounded-full" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-green-700 blur-[140px] rounded-full" />
      </div>

      {/* Twinkling Stars */}
      <div className="absolute inset-0 pointer-events-none z-0 opacity-40">
        <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white rounded-full animate-ping" style={{ animationDuration: "3s" }} />
        <div className="absolute top-1/3 left-2/3 w-1 h-1 bg-white rounded-full animate-ping" style={{ animationDuration: "4s" }} />
        <div className="absolute top-3/4 left-1/2 w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
        <div className="absolute top-1/2 left-1/5 w-1 h-1 bg-white rounded-full animate-pulse" />
      </div>

      {/* Top Banner: Category */}
      <header className="relative z-10 w-full flex flex-col items-center gap-6 sm:gap-10 lg:gap-12">
        <div className="bg-white/10 border border-white/15 backdrop-blur-md px-6 py-2 rounded-full flex items-center gap-2">
          <span className="text-white text-xs md:text-sm font-black tracking-widest flex items-center gap-2 uppercase">
            <Swords className="w-4 h-4 text-amber-300 animate-pulse" strokeWidth={1.8} aria-hidden="true" />
            {subtest}
          </span>
        </div>

        {/* Duelist Avatar Matchup */}
        <div className="relative w-full max-w-2xl flex items-center justify-between px-1 sm:px-4 md:px-12">
          {/* User Side */}
          <div className="flex flex-col items-center gap-4 z-10">
            <div className="relative">
            <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 rounded-full border-4 border-emerald-500 p-1 shadow-[0_0_20px_rgba(34,197,94,0.25)] overflow-hidden bg-slate-900">
                <Image
                  src={userAvatar}
                  alt="You"
                  width={128}
                  height={128}
                  className="w-full h-full object-cover rounded-full"
                  unoptimized
                />
              </div>
              <div className="absolute -bottom-2 right-0 bg-emerald-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg border border-emerald-400 shadow-lg">
                LEVEL {userLevel}
              </div>
            </div>
            <span className="text-slate-400 font-bold tracking-widest text-xs uppercase">Kamu</span>
          </div>

          {/* VS Divider */}
          <div className="flex flex-col items-center z-10 select-none">
            <div className="text-5xl md:text-7xl font-black italic tracking-tighter text-white animate-pulse drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]">
              VS
            </div>
            <div className="h-[2px] w-16 bg-gradient-to-r from-transparent via-white/30 to-transparent mt-2" />
          </div>

          {/* Searching Side */}
          <div className="flex flex-col items-center gap-4 z-10">
            <div className="relative">
              <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 rounded-full border-4 border-white/10 p-1 flex items-center justify-center bg-white/5 backdrop-blur-sm shadow-inner">
                <HelpCircle className="w-12 h-12 md:w-16 md:h-16 text-white/20" />
              </div>
              {/* Spinner Ring */}
              <div className="absolute -inset-2">
                <svg className="animate-spin w-full h-full opacity-35" viewBox="0 0 100 100">
                  <circle
                    className="text-emerald-300"
                    cx="50"
                    cy="50"
                    fill="none"
                    r="46"
                    stroke="currentColor"
                    strokeDasharray="12 18"
                    strokeWidth="2.5"
                  />
                </svg>
              </div>
            </div>
            <span className="text-emerald-200 font-bold text-xs animate-pulse">Mencari lawan...</span>
          </div>
        </div>
      </header>

      {/* Status Messages */}
      <main className="relative z-10 w-full max-w-lg flex flex-col items-center text-center my-6 sm:my-8">
        <div className="flex gap-2.5 mb-4 sm:mb-6">
          <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
          <div className="w-2.5 h-2.5 bg-green-300 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
          <div className="w-2.5 h-2.5 bg-emerald-200 rounded-full animate-bounce" style={{ animationDelay: "0.3s" }} />
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-2 tracking-tight">
          Mencari lawan yang sepadan...
        </h2>
        <p className="text-slate-400 font-medium text-sm mb-5 sm:mb-8">
          Mencocokkan peringkat dan tingkat kemampuan Anda.
        </p>

        {/* Indeterminate activity indicator: matchmaking has no measurable percentage. */}
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden" aria-hidden="true">
          <div className="h-full w-full rounded-full bg-emerald-400/70 animate-pulse" />
        </div>
      </main>

      {/* Footer / Controls */}
      <footer className="relative z-10 w-full max-w-md flex flex-col items-center gap-4 sm:gap-6">
        <div className="flex flex-col items-center">
          <div className="text-4xl font-mono font-bold text-white tracking-widest tabular-nums">
            {formatTime(seconds)}
          </div>
          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5">Durasi Pencarian</p>
        </div>

        <div className="w-full space-y-4">
          <button
            onClick={onCancel}
            className="w-full py-3.5 sm:py-4 rounded-2xl border border-white/10 hover:border-white/20 text-white font-bold text-sm tracking-wider hover:bg-white/5 active:scale-95 transition-all duration-200 backdrop-blur-md"
          >
            Batalkan Pencarian
          </button>
          <p className="text-[10px] text-slate-500 text-center leading-relaxed max-w-[280px] mx-auto">
            Jika dalam 2 menit lawan tidak ditemukan, pencarian akan dibatalkan secara otomatis.
          </p>
        </div>
      </footer>
    </div>
  );
}
