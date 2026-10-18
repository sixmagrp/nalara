import { Loader2 } from "lucide-react";

export default function AuthCallbackProcessingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7FEFB]">
      <Loader2 className="w-8 h-8 text-[#22C55E] animate-spin mb-4" />
      <p className="text-slate-500 font-medium">Signing you in…</p>
    </div>
  );
}
