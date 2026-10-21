"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Crown, Loader2, Sparkles } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const plans = [
  {
    name: "Free",
    description: "Mulai belajar dengan fitur dasar NALARA.",
    icon: Sparkles,
    featured: false,
    status: "Paket dasar",
  },
  {
    name: "Basic",
    description: "Rincian akses paket ini sedang disiapkan.",
    icon: Check,
    featured: false,
    status: "Belum tersedia",
  },
  {
    name: "Plus",
    description: "Rincian akses paket ini sedang disiapkan.",
    icon: Crown,
    featured: true,
    status: "Belum tersedia",
  },
];

export default function SubscriptionPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/auth");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--brand-700)]" aria-hidden="true" />
        <p className="text-sm font-medium text-[var(--text-secondary)]">Memuat paket...</p>
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <header className="mx-auto max-w-2xl text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand-100)] text-[var(--brand-800)]">
          <Sparkles className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
        </div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-800)]">Paket NALARA</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">Pilih paket belajarmu</h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          Informasi paket ditampilkan secara transparan. Paket berbayar dan pembelian belum tersedia.
        </p>
      </header>

      <section aria-label="Pilihan paket" className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
        {plans.map((plan) => {
          const Icon = plan.icon;
          return (
            <article
              key={plan.name}
              className={`relative flex min-w-0 flex-col rounded-2xl border bg-[var(--surface-card)] p-5 shadow-card sm:p-6 ${
                plan.featured
                  ? "border-[var(--brand-400)] ring-1 ring-[var(--brand-200)]"
                  : "border-[var(--border)]"
              }`}
            >
              {plan.featured && (
                <span className="absolute right-5 top-5 rounded-full bg-[var(--brand-100)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--brand-800)]">
                  Pilihan NALARA
                </span>
              )}
              <div className={`mb-5 flex h-11 w-11 items-center justify-center rounded-xl ${plan.featured ? "bg-[var(--brand-100)] text-[var(--brand-800)]" : "bg-[var(--surface-subtle)] text-[var(--text-secondary)]"}`}>
                <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">{plan.name}</h2>
              <p className="mt-2 min-h-10 text-sm leading-relaxed text-[var(--text-secondary)]">{plan.description}</p>
              <div className="my-5 h-px bg-[var(--border)]" />
              <p className="mb-5 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                {plan.name === "Free" ? "Paket gratis untuk menggunakan NALARA." : "Harga dan manfaat paket belum ditetapkan."}
              </p>
              <button
                type="button"
                disabled
                className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5 text-sm font-bold text-[var(--text-secondary)]"
                aria-label={`${plan.name}: ${plan.status}`}
              >
                {plan.name === "Free" ? "Paket saat ini" : plan.status}
              </button>
            </article>
          );
        })}
      </section>

      <aside className="mx-auto flex max-w-3xl flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 sm:flex-row sm:items-center sm:p-5">
        <div>
          <h2 className="font-bold text-[var(--text-primary)]">Butuh informasi transaksi?</h2>
          <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">Halaman pembayaran akan menampilkan metode dan riwayat transaksi saat fitur tersedia.</p>
        </div>
        <Link
          href="/payments"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-[var(--action-primary)] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--action-primary-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-700)]"
        >
          Payments <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </aside>
    </main>
  );
}
