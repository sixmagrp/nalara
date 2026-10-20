"use client";

import { useEffect } from "react";
import { Check, Crown, Loader2, Sparkles } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

const plans = [
  { name: "Free", price: 0, description: "Paket gratis NALARA", icon: Sparkles, featured: false },
  { name: "Basic", price: 29000, description: "Langganan Basic", icon: Check, featured: false },
  { name: "Plus", price: 59000, description: "Langganan Plus", icon: Crown, featured: true },
];

export default function SubscriptionPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/auth");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <Loader2 className="mb-4 h-8 w-8 animate-spin text-[#22C55E]" />
        <p className="font-medium text-slate-500">Memuat paket...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8">
      <header className="mb-10 text-center">
        <p className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-[#0EA5E9]">Paket NALARA</p>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Pilih paket belajarmu</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500">
          Pilih Free, Basic, atau Plus. Rincian perbedaan akses dan pembelian paket berlangganan akan tersedia setelah ditetapkan.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-3">
        {plans.map((plan) => {
          const Icon = plan.icon;
          return (
            <article key={plan.name} className={`relative flex flex-col rounded-3xl border bg-white p-6 shadow-sm ${plan.featured ? "border-[#0EA5E9] ring-2 ring-[#0EA5E9]/10" : "border-slate-200"}`}>
              {plan.featured && <span className="absolute -top-3 right-5 rounded-full bg-[#0EA5E9] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">Plus</span>}
              <div className={`mb-5 flex h-11 w-11 items-center justify-center rounded-2xl ${plan.featured ? "bg-sky-50 text-[#0EA5E9]" : "bg-slate-50 text-slate-500"}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-black text-slate-900">{plan.name}</h2>
              <p className="mt-1 text-sm text-slate-500">{plan.description}</p>
              <p className="mt-6 text-3xl font-black tracking-tight text-slate-900">
                {plan.price === 0 ? "Gratis" : `Rp${plan.price.toLocaleString("id-ID")}`}
                {plan.price > 0 && <span className="ml-1 text-sm font-semibold text-slate-400">/ bulan</span>}
              </p>
              <div className="my-6 h-px bg-slate-100" />
              <p className="mb-6 flex-1 text-sm leading-relaxed text-slate-500">
                Rincian fitur dan batas akses paket ini belum ditetapkan.
              </p>
              <button disabled className="w-full cursor-not-allowed rounded-xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-400" title="Pembelian paket belum tersedia">
                {plan.price === 0 ? "Paket saat ini" : "Segera hadir"}
              </button>
            </article>
          );
        })}
      </div>
      <p className="mt-6 text-center text-xs text-slate-400">Langganan berbayar belum dapat dibeli dari aplikasi.</p>
    </div>
  );
}
