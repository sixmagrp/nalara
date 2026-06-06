"use client";

import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-[#F7FEFB] flex flex-col items-center justify-center text-center px-6">
      <div className="w-20 h-20 bg-[#DCFCE7] rounded-2xl flex items-center justify-center mb-6">
        <WifiOff className="w-10 h-10 text-[#22C55E]" />
      </div>
      <h1 className="text-2xl font-black text-[#0D1F15] mb-2">Kamu Offline</h1>
      <p className="text-[#4B6B57] mb-8 max-w-xs">
        Beberapa halaman yang sudah kamu buka sebelumnya masih bisa diakses.
        Hubungkan internet untuk sinkronisasi progress.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="px-6 py-3 bg-[#22C55E] text-white font-bold rounded-full hover:bg-[#16A34A] transition-colors active:scale-95"
      >
        Coba Lagi
      </button>
    </div>
  );
}
