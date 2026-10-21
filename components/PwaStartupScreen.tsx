"use client";

import { useSyncExternalStore } from "react";
import BrandMark from "@/components/BrandMark";
import { useAuth } from "@/components/AuthProvider";

export default function PwaStartupScreen() {
  const { loading } = useAuth();
  const isStandalone = useSyncExternalStore(
    (onChange) => {
      const mediaQuery = window.matchMedia("(display-mode: standalone)");
      mediaQuery.addEventListener("change", onChange);
      return () => mediaQuery.removeEventListener("change", onChange);
    },
    () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true,
    () => false,
  );

  if (!isStandalone || !loading) return null;

  return (
    <div className="fixed inset-0 z-[600] grid min-h-[100dvh] place-items-center overflow-hidden bg-[var(--surface-page)] px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--brand-100)] opacity-60 blur-3xl"
      />

      <main role="status" aria-live="polite" className="relative flex flex-col items-center text-center">
        <BrandMark size={88} className="motion-safe:animate-[nalara-logo-breathe_2.8s_ease-in-out_infinite]" />
        <p className="mt-7 text-base font-semibold tracking-tight text-[var(--text-primary)]">
          Menyiapkan ruang belajarmu...
        </p>
        <div className="mt-5 flex items-center gap-2" aria-hidden="true">
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className="h-2 w-2 rounded-full bg-[var(--brand-700)] motion-safe:animate-[nalara-loading-dot_1.2s_ease-in-out_infinite] motion-reduce:opacity-70"
              style={{ animationDelay: `${dot * 160}ms` }}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
