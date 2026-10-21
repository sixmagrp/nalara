"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/AuthProvider";
import { LogOut, Flame } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/LanguageContext";
import BrandMark from "@/components/BrandMark";

export function Navbar() {
  const { user, metadata, logout } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  const streak = metadata?.streakCount || 0;

  return (
    <header className="fixed top-0 w-full px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-xl z-50 border-b border-slate-100">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-2xl font-black tracking-tighter text-[#22C55E]"
      >
        <BrandMark size={36} />
        <span>NALARA</span>
      </Link>
      {user && (
        <nav className="hidden md:flex items-center gap-8 font-medium text-slate-600">
          <Link href="/dashboard" className="hover:text-[#22C55E] transition-colors">
            {t('common.dashboard')}
          </Link>
          <Link href="/practice" className="hover:text-[#22C55E] transition-colors">
            {t('common.practice')}
          </Link>
          <Link href="/tryout" className="hover:text-[#22C55E] transition-colors">
            {t('common.tryout')}
          </Link>
          <Link href="/mastery" className="hover:text-[#22C55E] transition-colors">
            {t('common.mastery')}
          </Link>
        </nav>
      )}
      <div className="flex items-center gap-4">
        {user ? (
          <>
            {streak > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 rounded-full border border-orange-100 animate-in fade-in zoom-in duration-300">
                <Flame className="w-4 h-4 text-orange-600 fill-orange-600" />
                <span className="text-sm font-black text-orange-700">{streak}</span>
              </div>
            )}
            <Link href="/profile" className="hidden md:inline-block text-sm font-medium text-slate-600 hover:text-[#22C55E] transition-colors">
              {user.displayName || user.email?.split('@')[0]}
            </Link>
            <Button variant="ghost" onClick={logout} className="flex items-center gap-2 text-slate-500 hover:text-red-600">
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline-block">{t('common.logout')}</span>
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" className="hidden md:inline-flex" onClick={() => router.push('/auth')}>
              {t('common.login')}
            </Button>
            <Button onClick={() => router.push('/auth')}>{t('common.getStarted')}</Button>
          </>
        )}
      </div>
    </header>
  );
}
