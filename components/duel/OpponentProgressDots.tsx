import React from "react";

interface OpponentProgressDotsProps {
  progress: number;
  total?: number;
  label: string;
  colorClass?: string;
  activeColorClass?: string;
}

export default function OpponentProgressDots({
  progress,
  total = 10,
  label,
  colorClass = "bg-slate-200/50",
  activeColorClass = "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]",
}: OpponentProgressDotsProps) {
  return (
    <div className="flex flex-col items-center gap-2 w-full p-3 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10">
      <div className="flex items-center justify-between w-full px-1">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">{label}</span>
        <span className="text-xs font-mono font-bold text-emerald-200">{progress}/{total}</span>
      </div>
      <div className="flex items-center justify-between gap-1 w-full mt-1">
        {Array.from({ length: total }).map((_, idx) => {
          const isAnswered = idx < progress;
          return (
            <div
              key={idx}
              className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                isAnswered ? activeColorClass : colorClass
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
