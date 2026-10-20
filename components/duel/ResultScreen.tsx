import React, { useState, useEffect } from "react";
import { Award, ChevronDown, Check, X as CloseIcon, RotateCcw, Home, Gem } from "lucide-react";
import { Flash, Trophy as TrophyIcon } from "iconoir-react";
import MathRenderer from "@/components/MathRenderer";

interface ResultScreenProps {
  session: any;
  isPlayer1: boolean;
  rewards: {
    xp: number;
    gems: number;
  };
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export default function ResultScreen({
  session,
  isPlayer1,
  rewards,
  onPlayAgain,
  onGoHome,
}: ResultScreenProps) {
  const questions = session.questions || [];
  const myAnswers = (isPlayer1 ? session.player_1_answers : session.player_2_answers) || [];
  const oppAnswers = (isPlayer1 ? session.player_2_answers : session.player_1_answers) || [];
  const answerKey = session.answer_key || [];

  const myScore = isPlayer1 ? session.player_1_score : session.player_2_score;
  const oppScore = isPlayer1 ? session.player_2_score : session.player_1_score;

  const opponentProfile = isPlayer1 ? session.player_2_profile : session.player_1_profile;
  const opponentName = opponentProfile?.displayName || "Opponent";

  const isWin = session.winner_id === (isPlayer1 ? session.player_1_id : session.player_2_id);
  const isLoss = session.winner_id && session.winner_id !== (isPlayer1 ? session.player_1_id : session.player_2_id);
  const isDraw = session.status === "finished" && !session.winner_id;

  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null);

  // Confetti effect on victory
  useEffect(() => {
    if (!isWin) return;

    const colors = ["#22C55E", "#16A34A", "#10b981", "#f59e0b", "#ffffff"];
    const confettiContainer = document.createElement("div");
    confettiContainer.style.position = "fixed";
    confettiContainer.style.top = "0";
    confettiContainer.style.left = "0";
    confettiContainer.style.width = "100%";
    confettiContainer.style.height = "100%";
    confettiContainer.style.pointerEvents = "none";
    confettiContainer.style.zIndex = "9999";
    confettiContainer.style.overflow = "hidden";
    document.body.appendChild(confettiContainer);

    for (let i = 0; i < 80; i++) {
      const piece = document.createElement("div");
      piece.style.position = "absolute";
      piece.style.width = `${Math.random() * 8 + 6}px`;
      piece.style.height = `${Math.random() * 8 + 6}px`;
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.top = `-20px`;
      piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "0";
      piece.style.opacity = Math.random().toString();
      confettiContainer.appendChild(piece);

      const animation = piece.animate(
        [
          { top: "-20px", transform: "rotate(0deg) translateX(0)" },
          {
            top: "100vh",
            transform: `rotate(${Math.random() * 720}deg) translateX(${Math.random() * 100 - 50}px)`,
          },
        ],
        {
          duration: Math.random() * 2500 + 1500,
          easing: "cubic-bezier(0, .9, .57, 1)",
          delay: Math.random() * 300,
        }
      );

      animation.onfinish = () => piece.remove();
    }

    return () => {
      confettiContainer.remove();
    };
  }, [isWin]);

  const toggleDetails = (idx: number) => {
    setExpandedQuestion(expandedQuestion === idx ? null : idx);
  };

  // Determine Title Banner styling
  let bannerBg = "from-[#1A2E1F] via-[#22C55E] to-[#16A34A]";
  let resultTitle = "Hasil Seri";
  if (isWin) {
    bannerBg = "from-[#22C55E] via-[#16A34A] to-[#15803d]";
    resultTitle = "Kamu Menang!";
  } else if (isLoss) {
    bannerBg = "from-slate-800 via-slate-900 to-[#1A2E1F] border border-slate-700";
    resultTitle = "Tetap Semangat!";
  }

  const myAccuracy = Math.round(((myScore || 0) / questions.length) * 100) || 0;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8 space-y-8 font-sans pb-24">
      {/* Result Hero Banner */}
      <section className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${bannerBg} p-8 md:p-12 text-center text-white shadow-2xl`}>
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(circle_at_2px_2px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[length:24px_24px]" />
        
        {isWin && (
          <div className="relative z-10 animate-bounce mb-4 inline-block">
            <TrophyIcon className="w-16 h-16 text-amber-300 drop-shadow-[0_0_12px_rgba(253,224,71,0.5)]" strokeWidth={1.6} aria-hidden="true" />
          </div>
        )}

        <h2 className="relative z-10 text-3xl md:text-5xl font-black mb-6 tracking-tight">
          {resultTitle}
        </h2>

        {/* Score Display */}
        <div className="relative z-10 flex justify-center items-center gap-6 py-3 px-8 bg-white/10 backdrop-blur-md rounded-2xl inline-flex mx-auto border border-white/20">
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase font-bold tracking-widest opacity-80 mb-0.5">Anda</span>
            <span className="text-4xl md:text-5xl font-black leading-none">{myScore ?? 0}</span>
          </div>
          <div className="text-3xl font-light opacity-50">:</div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase font-bold tracking-widest opacity-80 mb-0.5">{opponentName}</span>
            <span className="text-4xl md:text-5xl font-black leading-none opacity-75">{oppScore ?? 0}</span>
          </div>
        </div>

        {/* Rewards */}
        <div className="relative z-10 mt-8 flex flex-col items-center gap-3">
          <div className="flex justify-center gap-3">
            <div className="flex items-center gap-1.5 bg-yellow-400 text-yellow-950 px-5 py-2.5 rounded-full font-black text-xs sm:text-sm shadow-md">
              <span>+{rewards.xp || 30} XP</span>
            </div>
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 text-white px-5 py-2.5 rounded-full font-black text-sm shadow-lg">
              <Gem className="w-5 h-5 text-sky-200" strokeWidth={1.8} aria-hidden="true" />
              <span>+{rewards.gems || 0} Gems</span>
              {isWin && <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full ml-1">WINNER</span>}
              {isDraw && <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full ml-1">DRAW</span>}
              {isLoss && <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full ml-1">CONSOLATION</span>}
            </div>
          </div>
          {isWin && (
            <p className="text-white/70 text-xs font-bold tracking-wider">
              Akurasi bonus termasuk dalam reward
            </p>
          )}
        </div>
      </section>

      {/* Stats Summary cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <span className="text-slate-400 font-bold text-xs uppercase tracking-wider">Akurasi</span>
          <h3 className="text-2xl font-black text-slate-800 mt-2 mb-3">{myAccuracy}%</h3>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-[#22C55E] rounded-full" style={{ width: `${myAccuracy}%` }} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <span className="text-slate-400 font-bold text-xs uppercase tracking-wider">Benar / Salah</span>
          <h3 className="text-2xl font-black text-slate-800 mt-2 mb-3">
            {myScore ?? 0} <span className="text-slate-400 font-bold text-sm">/ {questions.length - (myScore ?? 0)}</span>
          </h3>
          <div className="flex gap-0.5">
            {Array.from({ length: questions.length }).map((_, idx) => {
              const isCorrect = myAnswers[idx] === answerKey[idx];
              return (
                <div
                  key={idx}
                  className={`h-1.5 flex-1 rounded-full ${
                    isCorrect ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <span className="text-slate-400 font-bold text-xs uppercase tracking-wider">Mode Kompetisi</span>
          <h3 className="text-2xl font-black text-slate-800 mt-2 mb-1">UTBK Arena</h3>
          <p className="text-[10px] text-slate-400 font-bold">1v1 Real-time matchmaking</p>
        </div>
      </section>

      {/* Answer Review Accordion */}
      <section className="space-y-4">
        <h3 className="text-xl font-bold tracking-tight text-slate-800">Review Jawaban</h3>
        <div className="space-y-3">
          {questions.map((q: any, idx: number) => {
            const myAns = myAnswers[idx];
            const oppAns = oppAnswers[idx];
            const correctAns = answerKey[idx];

            const myIsCorrect = myAns === correctAns;
            const oppIsCorrect = oppAns === correctAns;

            const isExpanded = expandedQuestion === idx;

            return (
              <div
                key={idx}
                className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                  myIsCorrect && oppIsCorrect
                    ? "bg-emerald-50/20 border-emerald-100"
                    : myIsCorrect
                    ? "bg-[#DCFCE7]/20 border-[#22C55E]/20"
                    : "bg-rose-50/10 border-rose-100"
                }`}
              >
                <div
                  onClick={() => toggleDetails(idx)}
                  className="p-5 flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                        myIsCorrect ? "bg-[#22C55E] text-white" : "bg-rose-500 text-white"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <p className="text-slate-800 text-sm font-semibold truncate pr-4">
                      {q.question.replace(/\$/g, "")}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="flex flex-col items-center">
                      <span className="text-[8px] uppercase font-bold text-slate-400">Kamu</span>
                      <span className={`text-xs font-black flex items-center ${myIsCorrect ? "text-[#22C55E]" : "text-rose-500"}`}>
                        {myAns || "-"} {myIsCorrect ? <Check className="w-3 h-3 ml-0.5 stroke-[3]" /> : <CloseIcon className="w-3 h-3 ml-0.5 stroke-[3]" />}
                      </span>
                    </div>
                    
                    <div className="flex flex-col items-center">
                      <span className="text-[8px] uppercase font-bold text-slate-400">{opponentName}</span>
                      <span className={`text-xs font-black flex items-center ${oppIsCorrect ? "text-[#22C55E]" : "text-rose-500"}`}>
                        {oppAns || "-"} {oppIsCorrect ? <Check className="w-3 h-3 ml-0.5 stroke-[3]" /> : <CloseIcon className="w-3 h-3 ml-0.5 stroke-[3]" />}
                      </span>
                    </div>

                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-slate-100/50 pt-4 space-y-4">
                    <div className="bg-white rounded-2xl p-4 border border-slate-100 text-slate-700 text-sm leading-relaxed space-y-3">
                      <div className="font-bold text-[#22C55E] flex items-center gap-1.5">
                        <Award className="w-4 h-4" />
                        Soal Lengkap:
                      </div>
                      <div className="pl-1 text-slate-800 font-medium">
                        <MathRenderer text={q.question} />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-xs">
                        <div className={`p-2 rounded-xl border ${correctAns === "A" ? "bg-[#DCFCE7] border-[#22C55E]/30 font-bold" : "border-slate-100"}`}>
                          A. <MathRenderer text={q.optA} />
                        </div>
                        <div className={`p-2 rounded-xl border ${correctAns === "B" ? "bg-[#DCFCE7] border-[#22C55E]/30 font-bold" : "border-slate-100"}`}>
                          B. <MathRenderer text={q.optB} />
                        </div>
                        <div className={`p-2 rounded-xl border ${correctAns === "C" ? "bg-[#DCFCE7] border-[#22C55E]/30 font-bold" : "border-slate-100"}`}>
                          C. <MathRenderer text={q.optC} />
                        </div>
                        <div className={`p-2 rounded-xl border ${correctAns === "D" ? "bg-[#DCFCE7] border-[#22C55E]/30 font-bold" : "border-slate-100"}`}>
                          D. <MathRenderer text={q.optD} />
                        </div>
                        {q.optE && (
                          <div className={`p-2 rounded-xl border ${correctAns === "E" ? "bg-[#DCFCE7] border-[#22C55E]/30 font-bold" : "border-slate-100"} sm:col-span-2`}>
                            E. <MathRenderer text={q.optE} />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-[#DCFCE7]/50 rounded-2xl p-4 border border-[#22C55E]/20 text-slate-700 text-xs leading-relaxed">
                      <p className="font-bold text-[#22C55E] mb-1">Pembahasan Ringkas:</p>
                      Pilihan yang benar adalah <span className="font-bold text-[#16A34A]">{correctAns}</span>. Berdasarkan analisis logika dan pemecahan matematika di atas, pilihan ini terbukti valid.
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Action CTA Buttons */}
      <section className="flex flex-col items-center gap-4 pt-6">
        <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
          <button
            onClick={onPlayAgain}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#22C55E] to-[#16A34A] hover:from-[#16A34A] hover:to-[#15803d] text-white px-8 py-4 rounded-full font-black text-base shadow-lg shadow-green-500/20 active:scale-95 transition-all w-full sm:w-auto"
          >
            <RotateCcw className="w-4 h-4" />
            Main Lagi <Flash className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            onClick={onGoHome}
            className="flex items-center justify-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-600 px-8 py-4 rounded-full font-bold text-base active:scale-95 transition-all w-full sm:w-auto bg-white"
          >
            <Home className="w-4 h-4" />
            Kembali ke Duel Hub
          </button>
        </div>
      </section>
    </div>
  );
}
