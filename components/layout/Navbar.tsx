"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/AuthProvider";
import { LogOut, Flame } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useLanguage } from "@/lib/LanguageContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [streak, setStreak] = useState(0);
  const { t } = useLanguage();

  useEffect(() => {
    if (!user) return;

    const userRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(userRef, (doc) => {
      if (doc.exists()) {
        setStreak(doc.data().streakCount || 0);
      }
    });
    
    return () => {
      unsubscribe();
      setStreak(0);
    };
  }, [user]);

  return (
    <header className="fixed top-0 w-full px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-xl z-50 border-b border-slate-100">
      <Link
        href="/"
        className="text-2xl font-black tracking-tighter text-indigo-600"
      >
        NALARA
      </Link>
      <nav className="hidden md:flex items-center gap-8 font-medium text-slate-600">
        <Link href="/dashboard" className="hover:text-indigo-600 transition-colors">
          {t('common.dashboard')}
        </Link>
        <Link href="/practice" className="hover:text-indigo-600 transition-colors">
          {t('common.practice')}
        </Link>
        <Link href="/tryout" className="hover:text-indigo-600 transition-colors">
          {t('common.tryout')}
        </Link>
        <Link href="/mastery" className="hover:text-indigo-600 transition-colors">
          {t('common.mastery')}
        </Link>
      </nav>
      <div className="flex items-center gap-4">
        {user ? (
          <>
            {streak > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 rounded-full border border-orange-100 animate-in fade-in zoom-in duration-300">
                <Flame className="w-4 h-4 text-orange-600 fill-orange-600" />
                <span className="text-sm font-black text-orange-700">{streak}</span>
              </div>
            )}
            <Link href="/profile" className="hidden md:inline-block text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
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
