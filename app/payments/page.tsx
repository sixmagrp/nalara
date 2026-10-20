"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, NavArrowLeft, NavArrowRight, Page } from "iconoir-react";
import { Loader2 } from "lucide-react";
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
        <Loader2 className="mb-4 h-8 w-8 animate-spin text-[var(--brand-700)]" />
        <p className="font-medium text-slate-500">Memuat payments...</p>
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6 sm:py-10">
      <header>
        <Link
          href="/profile"
          className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-xl pr-3 text-sm font-bold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        >
          <NavArrowLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          Kembali ke profil
        </Link>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-800)]">Akun</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">Payments</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          Kelola metode pembayaran dan lihat riwayat transaksi NALARA.
        </p>
      </header>

      <Card className="flex items-start gap-3 border-amber-200 bg-[var(--reward-50)] p-4 sm:p-5">
        <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-[var(--reward-700)]" strokeWidth={1.8} aria-hidden="true" />
        <p className="text-sm leading-relaxed text-[var(--text-primary)]">
          Pembayaran online belum tersedia. Metode pembayaran dan transaksi akan muncul di sini setelah fitur pembayaran diaktifkan.
        </p>
      </Card>

      <section aria-labelledby="payment-methods-title">
        <h2 id="payment-methods-title" className="mb-3 text-lg font-bold text-[var(--text-primary)]">
          Metode pembayaran
        </h2>
        <Card className="flex flex-col items-center px-5 py-8 text-center sm:py-10">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand-50)] text-[var(--brand-800)]">
            <CreditCard className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
          </div>
          <h3 className="font-bold text-[var(--text-primary)]">Belum ada metode pembayaran</h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
            Metode pembayaran yang tersimpan akan ditampilkan di sini setelah pembayaran tersedia.
          </p>
          <Link
            href="/subscription"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--action-primary)] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--action-primary-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
          >
            Lihat paket langganan
            <NavArrowRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </Link>
        </Card>
      </section>

      <section aria-labelledby="payment-history-title">
        <h2 id="payment-history-title" className="mb-3 text-lg font-bold text-[var(--text-primary)]">
          Riwayat transaksi
        </h2>
        <Card className="flex flex-col items-center px-5 py-8 text-center sm:py-10">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface-subtle)] text-[var(--neutral-700)]">
            <Page className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
          </div>
          <h3 className="font-bold text-[var(--text-primary)]">Belum ada transaksi</h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
            Riwayat transaksi akan muncul di sini setelah kamu melakukan pembayaran.
          </p>
        </Card>
      </section>
    </main>
  );
}
