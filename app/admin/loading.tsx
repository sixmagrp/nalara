import { Loader2 } from "lucide-react";

export default function AdminLoading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0b1e] font-sans">
      <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
      <p className="mt-4 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">
        Loading Admin...
      </p>
    </div>
  );
}
