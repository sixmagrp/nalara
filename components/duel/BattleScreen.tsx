import React, { useEffect, useState, useRef } from "react";
import { Timer } from "lucide-react";
import { Gamepad } from "iconoir-react";
import MathRenderer from "@/components/MathRenderer";
import OpponentProgressDots from "./OpponentProgressDots";
import Image from "next/image";

interface BattleScreenProps {
  session: any;
  isPlayer1: boolean;
  onAnswerSubmit: (answers: string[], progress: number) => void;
  onTimeOutComplete: () => void;
}

export default function BattleScreen({
  session,
  isPlayer1,
  onAnswerSubmit,
  onTimeOutComplete,
}: BattleScreenProps) {
  const questions = session.questions || [];
  const currentProgress = isPlayer1 ? session.player_1_progress : session.player_2_progress;
  const myAnswers = (isPlayer1 ? session.player_1_answers : session.player_2_answers) || [];
  
  const opponentProgress = isPlayer1 ? session.player_2_progress : session.player_1_progress;
  const opponentProfile = isPlayer1 ? session.player_2_profile : session.player_1_profile;
  
  const currentQuestionIdx = Math.min(questions.length - 1, currentProgress);
  const currentQuestion = questions[currentQuestionIdx];

  const [timeLeft, setTimeLeft] = useState(30);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Reset timer on question change
  useEffect(() => {
    setTimeLeft(30);
    
    if (timerRef.current) clearInterval(timerRef.current);
    
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleTimeOut();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentProgress]);

  const handleTimeOut = () => {
    // Submit empty answer and advance
    const updatedAnswers = [...myAnswers];
    updatedAnswers[currentProgress] = ""; // Blank answer on timeout
    const nextProgress = currentProgress + 1;
    onAnswerSubmit(updatedAnswers, nextProgress);
  };

  const handleSelectOption = (optionKey: string) => {
    const updatedAnswers = [...myAnswers];
    updatedAnswers[currentProgress] = optionKey;
    const nextProgress = currentProgress + 1;
    onAnswerSubmit(updatedAnswers, nextProgress);
  };

  if (!currentQuestion) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-slate-400">
        <Gamepad className="w-12 h-12 animate-pulse mb-4 text-[var(--brand-700)]" strokeWidth={1.8} aria-hidden="true" />
        <p className="text-sm font-bold">Mempersiapkan arena pertarungan...</p>
      </div>
    );
  }

  const oppName = opponentProfile?.displayName || "Opponent";
  const oppAvatar = opponentProfile?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${oppName}`;

  const options = [
    { key: "A", text: currentQuestion.optA },
    { key: "B", text: currentQuestion.optB },
    { key: "C", text: currentQuestion.optC },
    { key: "D", text: currentQuestion.optD },
    { key: "E", text: currentQuestion.optE },
  ].filter((opt) => opt.text); // Filter out empty choices if any

  // Timer stroke offset
  const strokeDashoffset = (timeLeft / 30) * 100;
  const isDangerTime = timeLeft <= 5;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6 font-sans">
      {/* Active Question & Timer Block */}
      <div className="lg:col-span-3 space-y-6">
        {/* Game Header: Progress & Timer */}
        <div className="flex items-center justify-between bg-white rounded-3xl border border-slate-100 p-5 shadow-sm">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-black text-[var(--brand-800)] uppercase tracking-widest">Pertanyaan</span>
            <span className="text-xl font-black text-slate-800 leading-none">
              Soal {currentProgress + 1} <span className="text-slate-400 font-bold text-sm">dari 10</span>
            </span>
          </div>

          {/* Circular Countdown Timer */}
          <div className="relative w-14 h-14 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle
                className="text-slate-100"
                cx="18"
                cy="18"
                fill="none"
                r="16"
                stroke="currentColor"
                strokeWidth="2.5"
              />
              <circle
                className={`transition-all duration-1000 ${
                  isDangerTime ? "text-rose-500 drop-shadow-[0_0_4px_rgba(244,63,94,0.5)]" : "text-[var(--brand-700)]"
                }`}
                cx="18"
                cy="18"
                fill="none"
                r="16"
                stroke="currentColor"
                strokeDasharray="100"
                strokeDashoffset={100 - strokeDashoffset}
                strokeLinecap="round"
                strokeWidth="2.5"
              />
            </svg>
            <div className={`absolute font-mono font-black text-base ${isDangerTime ? "text-rose-600 animate-pulse text-lg" : "text-slate-800"}`}>
              {timeLeft}
            </div>
          </div>
        </div>

        {/* Question Area */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm flex flex-col gap-6 relative overflow-hidden min-h-[180px] justify-center">
          <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-emerald-500 to-[var(--brand-800)]" />
          <div className="text-slate-800 text-base sm:text-lg font-medium leading-relaxed">
            <MathRenderer text={currentQuestion.question} />
          </div>
        </div>

        {/* Choices Options Grid */}
        <div className="space-y-3">
          {options.map((opt) => (
            <button
              key={opt.key}
              onClick={() => handleSelectOption(opt.key)}
              className="w-full text-left bg-white hover:bg-[var(--brand-50)] hover:border-[var(--brand-200)] text-slate-700 active:scale-[0.99] border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 group flex items-start gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              <span className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center font-bold text-slate-500 group-hover:bg-[var(--action-primary)] group-hover:text-white group-hover:border-[var(--action-primary)] transition-colors shrink-0">
                {opt.key}
              </span>
              <span className="text-sm font-semibold group-hover:text-slate-900 transition-colors pt-1.5 leading-normal">
                <MathRenderer text={opt.text} />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Real-time Match Stats Sidebar */}
      <div className="lg:col-span-1 space-y-6">
        {/* Opponent Live Status Card */}
        <div className="bg-slate-900 rounded-3xl border border-white/10 p-6 text-white space-y-6 shadow-xl relative overflow-hidden">
          {/* Ambient Glow */}
          <div className="absolute -top-12 -right-12 w-24 h-24 bg-emerald-600/20 rounded-full blur-xl pointer-events-none" />
          
          <div className="flex items-center gap-2.5 pb-4 border-b border-white/10">
            <Gamepad className="w-5 h-5 text-emerald-300" strokeWidth={1.8} aria-hidden="true" />
            <span className="text-xs font-black uppercase tracking-widest text-emerald-200">Status Lawan</span>
          </div>

          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-4 border-emerald-500/30 overflow-hidden bg-slate-800 p-0.5">
                <Image
                  src={oppAvatar}
                  alt={oppName}
                  width={80}
                  height={80}
                  className="w-full h-full object-cover rounded-full"
                  unoptimized
                />
              </div>
              <div className="absolute -bottom-1.5 right-0 bg-emerald-500 w-4 h-4 rounded-full border-2 border-slate-900 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
              </div>
            </div>
            <div className="text-center">
              <h4 className="font-bold text-base tracking-tight truncate max-w-[140px]">{oppName}</h4>
              <p className="text-[10px] font-bold text-emerald-200 uppercase tracking-widest mt-0.5">Live Combatant</p>
            </div>
          </div>

          {/* Opponent Progress Dots */}
          <OpponentProgressDots
            progress={opponentProgress || 0}
            total={10}
            label={`${oppName} Progress`}
            colorClass="bg-white/10"
            activeColorClass="bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
          />
        </div>
      </div>
    </div>
  );
}
