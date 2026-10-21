"use client";

import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, ArrowRight, RotateCcw } from "lucide-react";
import Link from "next/link";
import ModalPortal from "@/components/ModalPortal";

interface DomainDelta {
  name: string;
  before: number;
  after: number;
}

interface SessionRecapProps {
  sessionCorrect: number;
  sessionTotal: number;
  sessionAccuracyBefore: number;  // accuracy at session start
  sessionAccuracyAfter: number;   // accuracy at session end (current)
  domainDeltas: DomainDelta[];
  onClose: () => void;
  onContinue: () => void;
}

export default function SessionRecapModal({
  sessionCorrect,
  sessionTotal,
  sessionAccuracyBefore,
  sessionAccuracyAfter,
  domainDeltas,
  onClose,
  onContinue,
}: SessionRecapProps) {
  const delta = sessionAccuracyAfter - sessionAccuracyBefore;
  const sessionAcc = sessionTotal > 0 ? Math.round((sessionCorrect / sessionTotal) * 100) : 0;

  const improved = domainDeltas.filter(d => d.after > d.before);
  const regressed = domainDeltas.filter(d => d.after < d.before);

  return (
    <ModalPortal>
    <AnimatePresence>
      <div className="fixed inset-0 z-[350] flex min-h-[100dvh] w-screen items-end sm:items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="relative w-full max-w-sm bg-white rounded-[2rem] overflow-hidden shadow-2xl"
        >
          {/* Header */}
          <div className="bg-gradient-to-br from-[#1A2E1F] to-[#22C55E] p-7 text-white text-center">
            <p className="text-[10px] font-black tracking-[0.3em] text-green-200 uppercase mb-2">Sesi Selesai 🎯</p>
            <h2 className="text-4xl font-black tracking-tight mb-1">{sessionAcc}%</h2>
            <p className="text-green-200 text-sm font-bold">{sessionCorrect} benar dari {sessionTotal} soal</p>
          </div>

          {/* Before / After */}
          <div className="px-6 py-5 border-b border-slate-100">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Akurasi Keseluruhan</p>
            <div className="flex items-center justify-between gap-3">
              <div className="text-center flex-1 bg-slate-50 rounded-2xl py-3 px-2">
                <p className="text-[10px] font-bold text-slate-400 mb-1">Sebelum</p>
                <p className="text-2xl font-black text-slate-700">{sessionAccuracyBefore}%</p>
              </div>

              <div className={`flex flex-col items-center gap-1 ${delta > 0 ? "text-[#22C55E]" : delta < 0 ? "text-red-500" : "text-slate-400"}`}>
                {delta > 0 ? <TrendingUp className="w-5 h-5" /> : delta < 0 ? <TrendingDown className="w-5 h-5" /> : <Minus className="w-4 h-4" />}
                <span className="text-xs font-black">{delta > 0 ? `+${delta}` : delta === 0 ? "±0" : delta}%</span>
              </div>

              <div className={`text-center flex-1 rounded-2xl py-3 px-2 ${delta > 0 ? "bg-[#DCFCE7]" : delta < 0 ? "bg-red-50" : "bg-slate-50"}`}>
                <p className="text-[10px] font-bold text-slate-400 mb-1">Sesudah</p>
                <p className={`text-2xl font-black ${delta > 0 ? "text-[#16A34A]" : delta < 0 ? "text-red-600" : "text-slate-700"}`}>{sessionAccuracyAfter}%</p>
              </div>
            </div>
          </div>

          {/* Domain highlights */}
          {(improved.length > 0 || regressed.length > 0) && (
            <div className="px-6 py-4 border-b border-slate-100 space-y-2">
              {improved.slice(0, 2).map(d => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 truncate max-w-[160px]">📈 {d.name}</span>
                  <span className="font-black text-[#22C55E] shrink-0 ml-2">+{d.after - d.before} poin</span>
                </div>
              ))}
              {regressed.slice(0, 1).map(d => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-500 truncate max-w-[160px]">⚠️ {d.name}</span>
                  <span className="font-black text-red-500 shrink-0 ml-2">{d.after - d.before} poin</span>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="p-5 flex flex-col gap-3">
            <button
              onClick={onContinue}
              className="w-full flex items-center justify-center gap-2 bg-[#22C55E] text-white font-black py-3.5 rounded-2xl hover:bg-[#16A34A] active:scale-95 transition-all shadow-md shadow-green-200"
            >
              <RotateCcw className="w-4 h-4" /> Lanjut Latihan
            </button>
            <Link
              href="/mastery"
              onClick={onClose}
              className="w-full flex items-center justify-center gap-2 bg-slate-100 text-slate-700 font-black py-3 rounded-2xl hover:bg-slate-200 active:scale-95 transition-all text-sm"
            >
              Lihat Analytics <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
    </ModalPortal>
  );
}
