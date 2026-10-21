"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/lib/LanguageContext";
import { Loader2 } from "lucide-react";
import BrandMark from "@/components/BrandMark";

type Mode = "signin" | "signup" | "reset";

export default function AuthPage() {
  const { t } = useLanguage();
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, resetPassword } =
    useAuth();
  const router = useRouter();
  const search = useSearchParams();
  const redirectTo = search.get("redirectTo") || "/dashboard";

  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const oauthError = search.get("error");
  const [error, setError] = useState<string | null>(
    oauthError === "oauth_failed" ? "Google sign-in gagal. Coba lagi." : null
  );
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      if (mode === "signin") {
        const { error } = await signInWithEmail(email, password);
        if (error) setError(error);
        else router.push(redirectTo);
      } else if (mode === "signup") {
        const { error } = await signUpWithEmail(email, password, name);
        if (error) setError(error);
        else setInfo("Cek email kamu untuk konfirmasi. Setelah verifikasi, login kembali.");
      } else {
        const { error } = await resetPassword(email);
        if (error) setError(error);
        else setInfo("Link reset password telah dikirim ke email kamu.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle(redirectTo !== "/dashboard" ? redirectTo : undefined);
      // OAuth redirects, no further action here
    } catch (e: any) {
      setError(e?.message || "Google sign-in gagal.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F7FEFB] font-sans">
      <div className="mb-8 text-center">
        <Link href="/">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-2 flex items-center justify-center gap-3 text-4xl font-black tracking-tighter text-[#22C55E]"
          >
            <BrandMark size={52} />
            <span>NALARA</span>
          </motion.div>
        </Link>
        <p className="text-slate-500 font-medium tracking-tight">
          The Intellectual Sanctuary
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white p-8 rounded-2xl border border-slate-100 shadow-2xl shadow-green-100/50"
      >
        <h2 className="text-2xl font-bold text-slate-900 mb-1">
          {mode === "signin" && "Selamat Datang Kembali"}
          {mode === "signup" && "Buat Akun Baru"}
          {mode === "reset" && "Reset Kata Sandi"}
        </h2>
        <p className="text-slate-500 text-sm mb-6">
          {mode === "signin" && "Masuk untuk lanjut belajar."}
          {mode === "signup" && "Daftar gratis dan mulai perjalananmu."}
          {mode === "reset" && "Kami akan kirim link ke emailmu."}
        </p>

        {mode !== "reset" && (
          <>
            <button
              onClick={handleGoogle}
              disabled={loading}
              className="w-full border border-slate-200 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-50 transition-colors mb-4 disabled:opacity-50"
            >
              Lanjutkan dengan Google
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-slate-400 font-bold">ATAU</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "signup" && (
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E] outline-none"
                placeholder="Nama lengkap"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E] outline-none"
              placeholder="you@example.com"
            />
          </div>

          {mode !== "reset" && (
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Kata Sandi
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E] outline-none"
                placeholder="••••••••"
              />
            </div>
          )}

          {error && (
            <div className="text-xs text-red-600 font-semibold bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </div>
          )}
          {info && (
            <div className="text-xs text-emerald-700 font-semibold bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#22C55E] hover:bg-[#16A34A] shadow-lg shadow-green-200 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === "signin" && "Masuk"}
            {mode === "signup" && "Buat Akun"}
            {mode === "reset" && "Kirim Link Reset"}
          </button>
        </form>

        <div className="mt-6 text-sm text-center text-slate-600 space-x-3">
          {mode === "signin" && (
            <>
              <button
                onClick={() => { setMode("signup"); setError(null); setInfo(null); }}
                className="text-[#22C55E] font-bold hover:text-[#16A34A]"
              >
                Daftar
              </button>
              <span>·</span>
              <button
                onClick={() => { setMode("reset"); setError(null); setInfo(null); }}
                className="text-[#22C55E] font-bold hover:text-[#16A34A]"
              >
                Lupa kata sandi?
              </button>
            </>
          )}
          {mode === "signup" && (
            <button
              onClick={() => { setMode("signin"); setError(null); setInfo(null); }}
              className="text-[#22C55E] font-bold hover:text-[#16A34A]"
            >
              Sudah punya akun? Masuk
            </button>
          )}
          {mode === "reset" && (
            <button
              onClick={() => { setMode("signin"); setError(null); setInfo(null); }}
              className="text-[#22C55E] font-bold hover:text-[#16A34A]"
            >
              Kembali ke halaman masuk
            </button>
          )}
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 text-xs text-slate-400 text-center max-w-xs"
      >
        Securely powered by Supabase.
      </motion.p>
    </div>
  );
}
