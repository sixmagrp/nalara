"use client";

import { useState } from "react";
import { Download, X } from "lucide-react";
import { useInstallPrompt } from "@/hooks/use-install-prompt";

export function InstallBanner() {
  const { canInstall, isInstalled, install } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(false);

  if (!canInstall || isInstalled || dismissed) return null;

  return (
    <div className="mx-4 mb-4 bg-[#DCFCE7] border border-[#bbf7d0] rounded-2xl p-4 flex items-center gap-3">
      <div className="w-10 h-10 bg-[#22C55E] rounded-xl flex items-center justify-center shrink-0">
        <Download className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-[#0D1F15] text-sm">Install NALARA</p>
        <p className="text-xs text-[#4B6B57]">Akses lebih cepat langsung dari home screen</p>
      </div>
      <button
        onClick={install}
        className="px-4 py-2 bg-[#22C55E] text-white text-xs font-bold rounded-full shrink-0"
      >
        Install
      </button>
      <button onClick={() => setDismissed(true)} className="text-slate-400 hover:text-slate-600">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
