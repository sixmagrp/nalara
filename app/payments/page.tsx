"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, CreditCard, Loader2, ReceiptText } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Card } from "@/components/ui/Card";

export default function PaymentsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/auth");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <Loader2 className="mb-4 h-8 w-8 animate-spin text-[#22C55E]" />
        <p className="font-medium text-slate-500">Memuat payments...</p>
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6 sm:py-10">
      <header>
        <Link
          href="/profile"
          className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-xl pr-3 text-sm font-bold text-slate-500 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke profil
        </Link>
        <p className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-[#22C55E]">Akun</p>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Payments</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Kelola metode pembayaran dan lihat riwayat transaksi NALARA.
        </p>
      </header>

      <Card className="flex items-start gap-3 border-amber-100 bg-amber-50 p-4 sm:p-5">
        <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <p className="text-sm leading-relaxed text-amber-900">
          Pembayaran online belum tersedia. Metode pembayaran dan transaksi akan muncul di sini setelah fitur pembayaran diaktifkan.
        </p>
      </Card>

      <section aria-labelledby="payment-methods-title">
        <h2 id="payment-methods-title" className="mb-3 text-lg font-black text-slate-900">
          Metode pembayaran
        </h2>
        <Card className="flex flex-col items-center px-5 py-8 text-center sm:py-10">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <CreditCard className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-slate-900">Belum ada metode pembayaran</h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
            Metode pembayaran yang tersimpan akan ditampilkan di sini setelah pembayaran tersedia.
          </p>
          <Link
            href="/subscription"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#22C55E] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#16A34A]"
          >
            Lihat paket langganan
            <ChevronRight className="h-4 w-4" />
          </Link>
        </Card>
      </section>

      <section aria-labelledby="payment-history-title">
        <h2 id="payment-history-title" className="mb-3 text-lg font-black text-slate-900">
          Riwayat transaksi
        </h2>
        <Card className="flex flex-col items-center px-5 py-8 text-center sm:py-10">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <ReceiptText className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-slate-900">Belum ada transaksi</h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
            Riwayat transaksi akan muncul di sini setelah kamu melakukan pembayaran.
          </p>
        </Card>
      </section>
    </main>
  );
}
