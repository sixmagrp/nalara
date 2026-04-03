"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/AuthProvider";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <header className="fixed top-0 w-full px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-xl z-50 border-b border-slate-100">
      <Link
        href="/"
        className="text-2xl font-black tracking-tighter text-indigo-600"
      >
        NALARA
      </Link>
      <nav className="hidden md:flex items-center gap-8 font-medium text-slate-600">
        <Link href="/about" className="hover:text-indigo-600 transition-colors">
          About
        </Link>
        <Link
          href="/resources"
          className="hover:text-indigo-600 transition-colors"
        >
          Resources
        </Link>
      </nav>
      <div className="flex items-center gap-4">
        {user ? (
          <>
            <Link href="/profile" className="hidden md:inline-block text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
              {user.displayName || user.email?.split('@')[0]}
            </Link>
            <Button variant="ghost" onClick={logout} className="flex items-center gap-2 text-slate-500 hover:text-red-600">
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline-block">Sign Out</span>
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" className="hidden md:inline-flex" onClick={() => router.push('/auth')}>
              Log in
            </Button>
            <Button onClick={() => router.push('/auth')}>Get Started</Button>
          </>
        )}
      </div>
    </header>
  );
}
