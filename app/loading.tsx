import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7FEFB] font-sans">
      <div className="relative">
        <div className="absolute inset-0 bg-[#22C55E]/20 rounded-full blur-xl animate-pulse" />
        <Loader2 className="w-10 h-10 text-[#22C55E] animate-spin relative" />
      </div>
      <p className="mt-4 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">
        Loading...
      </p>
    </div>
  );
}
