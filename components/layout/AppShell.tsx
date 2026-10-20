"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import GlobalNav from "./GlobalNav";
import { BrainCircuit, ChevronLeft, Gem } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
const StoreModal = dynamic(() => import("../StoreModal"), { ssr: false });
const NotificationBell = dynamic(() => import("../notifications/NotificationBell"), { ssr: false });
import { useAuth } from "../AuthProvider";
import { OfflineBanner } from "../OfflineBanner";

const PAGE_NAMES: Record<string, string> = {
  "/dashboard":  "Dashboard",
  "/learn":      "Learning Path",
  "/practice":   "Practice",
  "/duel":       "1v1 Arena",
  "/tryout":     "Try Out",
  "/profile":    "Profile",
  "/leaderboard":"Leaderboard",
  "/mastery":    "Mastery",
  "/assistant":  "AI Tutor",
  "/subscription": "Paket Langganan",
  "/payments":   "Payments",
  "/badges":     "Badge Almanac",
  "/resources":  "Resources",
  "/activity":   "Aktivitas Teman",
  "/notifications": "Notifikasi",
};

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Routes without global layout
  const isPublicRoute = pathname === "/" || pathname === "/auth" || pathname === "/about" || pathname.startsWith("/admin");

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // We defer the state update to the next tick to satisfy strict linting 
    // against synchronous setState in effects (Next.js 15 preference)
    const timeout = setTimeout(() => {
      const saved = localStorage.getItem("nalara-sidebar-collapsed");
      if (saved === "true") setIsCollapsed(true);
      setMounted(true);
    }, 0);
    return () => clearTimeout(timeout);
  }, []);

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem("nalara-sidebar-collapsed", String(newState));
  };

  const { user, metadata } = useAuth();
  const userProfile = metadata;
  const [isStoreOpen, setIsStoreOpen] = useState(false);

  // Allow any page to open the store by dispatching a custom event
  useEffect(() => {
    const handler = () => setIsStoreOpen(true);
    window.addEventListener("open-store", handler);
    return () => window.removeEventListener("open-store", handler);
  }, []);

  if (isPublicRoute) {
    return <>{children}</>;
  }

  // Prevent hydration flash
  if (!mounted) return (
    <div className="flex bg-[#F7FEFB] h-screen w-screen">
      <div className="hidden lg:block w-[280px] bg-white border-r border-slate-100 h-full shrink-0" />
      <div className="flex-1" />
    </div>
  );

  return (
    <div className="flex h-screen bg-[#F7FEFB] overflow-hidden selection:bg-[#22C55E]/30 font-sans text-slate-900">
      <OfflineBanner />
      {/* Sidebar (Desktop) */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-slate-100 shrink-0 transition-all duration-500 ease-in-out relative z-[100] shadow-sm ${
          isCollapsed ? "w-[88px]" : "w-[280px]"
        }`}
      >
        {/* Toggle Button - Modern Circular Button */}
        <button
          onClick={toggleSidebar}
          aria-label={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          className="absolute -right-4 top-12 w-8 h-8 bg-[#22C55E] text-white rounded-full flex items-center justify-center shadow-xl hover:bg-[#16A34A] transition-all z-[110] active:scale-90 border-4 border-[#F7FEFB]"
        >
          <ChevronLeft className={`w-4 h-4 transition-transform duration-500 ${isCollapsed ? "rotate-180" : ""}`} />
        </button>

        <div className={`h-24 flex items-center overflow-hidden transition-all duration-500 border-b border-slate-100 ${isCollapsed ? "justify-center px-0" : "gap-3 px-8"}`}>
          <div className="w-10 h-10 bg-[#22C55E] rounded-xl flex items-center justify-center shadow-[0_0_16px_rgba(34,197,94,0.3)] shrink-0">
            <BrainCircuit className="w-6 h-6 text-white" />
          </div>
          {!isCollapsed && (
            <span className="font-black text-2xl tracking-tighter text-[#0D1F15] uppercase mt-1 animate-in fade-in slide-in-from-left-2 duration-500">
              Nalara
            </span>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto no-scrollbar">
          <GlobalNav isCollapsed={isCollapsed} />
        </div>
        
        {/* Sidebar footer — avatar only */}
        <div className="p-4 border-t border-slate-100 flex justify-center">
          <Link href="/profile" title="Profile">
            <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-slate-200 hover:border-[#22C55E]/60 transition-colors shrink-0 bg-[#DCFCE7] flex items-center justify-center">
              {user?.photoURL ? (
                <Image
                  src={user.photoURL}
                  alt={user?.displayName ?? "Profile"}
                  width={36}
                  height={36}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  unoptimized
                />
              ) : (
                <span className="text-[#22C55E] font-black text-sm leading-none select-none">
                  {(user?.displayName ?? user?.email ?? "S").charAt(0).toUpperCase()}
                </span>
              )}
            </div>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden bg-[#F7FEFB]">

        {/* ── Top Header Bar (Desktop) ── */}
        <header className="hidden lg:flex h-16 shrink-0 items-center justify-between px-8 bg-[#F7FEFB]/95 backdrop-blur-xl border-b border-[#E2F0E8] z-40">
          {/* Page title */}
          <div>
            <p className="font-black text-[#0D1F15] text-base tracking-tight leading-none">
              {PAGE_NAMES[pathname] ?? Object.entries(PAGE_NAMES).find(([k]) => pathname.startsWith(k))?.[1] ?? "Nalara"}
            </p>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <NotificationBell />

            {/* Gems counter */}
            <button
              onClick={() => setIsStoreOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 bg-[#FEF3C7] border border-[#fde68a] rounded-full hover:bg-[#fde68a] transition-colors"
            >
              <Gem className="w-4 h-4 text-[#0369A1]" strokeWidth={2} aria-hidden="true" />
              <span className="text-sm font-black text-[#d97706]">
                {userProfile?.gems?.toLocaleString() ?? 0}
              </span>
            </button>

            {/* Profile avatar */}
            <Link
              href="/profile"
              className="w-9 h-9 rounded-full bg-[#1A2E1F] overflow-hidden border-2 border-[#E2F0E8] hover:border-[#22C55E] transition-colors flex items-center justify-center shrink-0"
            >
              {user?.photoURL ? (
                <Image
                  src={user.photoURL}
                  alt={user.displayName ?? "Profile"}
                  width={36}
                  height={36}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  unoptimized
                />
              ) : (
                <span className="text-white font-black text-sm">
                  {(user?.displayName ?? user?.email ?? "S").charAt(0).toUpperCase()}
                </span>
              )}
            </Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto scroll-smooth no-scrollbar p-0">
          <main className="w-full min-h-full">
            {children}
          </main>

          {/* Mobile Padding Buffer — ruang untuk bottom nav + safe area iOS */}
          <div className="h-28 lg:hidden w-full shrink-0" />
        </div>
      </div>

      {/* Bottom Nav (Mobile) */}
      <div
        style={{ backgroundColor: '#1A2E1F' }}
        className="lg:hidden fixed bottom-0 left-0 right-0 bg-opacity-95 backdrop-blur-xl border-t border-white/10 rounded-t-[2.5rem] shadow-[0_-20px_40px_rgba(0,0,0,0.4)] z-[100] pb-safe"
      >
        <GlobalNav isMobile />
      </div>

      {isStoreOpen && (
        <StoreModal 
          isOpen={isStoreOpen} 
          onClose={() => setIsStoreOpen(false)} 
          userProfile={userProfile} 
          uid={user?.uid || ""} 
        />
      )}
    </div>
  );
}
