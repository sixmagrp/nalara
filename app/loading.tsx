import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#faf8ff] font-sans">
      <div className="relative">
        <div className="absolute inset-0 bg-indigo-600/20 rounded-full blur-xl animate-pulse" />
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin relative" />
      </div>
      <p className="mt-4 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">
        Loading...
      </p>
    </div>
  );
}
