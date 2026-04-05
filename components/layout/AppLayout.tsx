"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  BookOpen,
  BrainCircuit,
  LineChart,
  User,
  GraduationCap,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import Image from "next/image";

const navItems = [
  { name: "Learn", href: "/learn", icon: GraduationCap },
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Practice", href: "/practice", icon: BookOpen },
  { name: "Mastery", href: "/mastery", icon: LineChart },
  { name: "AI Tutor", href: "/assistant", icon: BrainCircuit },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  
  const displayName = user?.displayName || user?.email?.split('@')[0] || "Scholar";
  const avatarUrl = user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}&backgroundColor=1e293b`;

  return (
    <div className="min-h-screen bg-[#faf8ff] text-slate-900 pb-32 md:pb-12 md:pl-64">
      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 w-full px-6 py-3 flex justify-between items-center bg-white/80 backdrop-blur-xl z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-black tracking-tighter text-indigo-600">
            NALARA
          </span>
        </div>
        <Link href="/profile" className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 hover:bg-indigo-200 transition-colors overflow-hidden relative">
          {user?.photoURL ? (
            <Image 
              src={user.photoURL} 
              alt="Profile" 
              fill
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover" 
            />
          ) : (
            <User className="w-5 h-5" />
          )}
        </Link>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col fixed top-0 left-0 w-64 h-screen bg-white border-r border-slate-100 z-50">
        <div className="p-6">
          <Link
            href="/dashboard"
            className="text-3xl font-black tracking-tighter text-indigo-600"
          >
            NALARA
          </Link>
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all",
                  isActive
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                <Icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-100">
          <Link href="/profile" className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 overflow-hidden relative">
              {user?.photoURL ? (
                <Image 
                  src={user.photoURL} 
                  alt="Profile" 
                  fill
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover" 
                />
              ) : (
                <User className="w-5 h-5" />
              )}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-slate-900 truncate">{displayName}</p>
              <p className="text-xs text-slate-500">Free Plan</p>
            </div>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="pt-20 md:pt-8 px-6 max-w-4xl mx-auto">{children}</main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 bg-white/90 backdrop-blur-xl shadow-[0_-10px_30px_rgba(0,0,0,0.05)] rounded-t-[2rem] border-t border-slate-100 overflow-hidden">
        <div className="flex items-center justify-start overflow-x-auto px-4 pb-6 pt-3 gap-2" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center px-3 py-2 rounded-2xl transition-all active:scale-95 min-w-[72px] flex-shrink-0",
                  isActive
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-slate-400 hover:text-indigo-500 hover:bg-slate-50",
                )}
              >
                <Icon className="w-6 h-6 mb-1" />
                <span className="text-[10px] font-bold tracking-wide uppercase">
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
