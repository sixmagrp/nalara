"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import GlobalNav from "./GlobalNav";
import { BrainCircuit, ChevronLeft } from "lucide-react";
import dynamic from "next/dynamic";
const StoreModal = dynamic(() => import("./StoreModal"), { ssr: false });
import { useAuth } from "./AuthProvider";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Routes without global layout
  const isPublicRoute = pathname === "/" || pathname === "/auth" || pathname.startsWith("/admin");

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

  if (isPublicRoute) {
    return <>{children}</>;
  }

  // Prevent hydration flash
  if (!mounted) return (
    <div className="flex bg-[#faf8ff] h-screen w-screen">
      <div className="hidden lg:block w-[280px] bg-[#131b2e] h-full shrink-0" />
      <div className="flex-1" />
    </div>
  );

  return (
    <div className="flex h-screen bg-[#faf8ff] overflow-hidden selection:bg-indigo-500/30 font-sans text-slate-900">
      {/* Sidebar (Desktop) */}
      <aside 
        style={{ backgroundColor: '#131b2e' }}
        className={`hidden lg:flex flex-col border-r border-white/10 shrink-0 transition-all duration-500 ease-in-out relative z-[100] shadow-2xl ${
          isCollapsed ? "w-[88px]" : "w-[280px]"
        }`}
      >
        {/* Toggle Button - Modern Circular Button */}
        <button 
          onClick={toggleSidebar}
          aria-label={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          className="absolute -right-4 top-12 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-xl hover:bg-indigo-500 transition-all z-[110] active:scale-90 border-4 border-[#faf8ff]"
        >
          <ChevronLeft className={`w-4 h-4 transition-transform duration-500 ${isCollapsed ? "rotate-180" : ""}`} />
        </button>

        <div className={`h-24 flex items-center overflow-hidden transition-all duration-500 border-b border-white/5 ${isCollapsed ? "justify-center px-0" : "gap-3 px-8"}`}>
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.4)] shrink-0">
            <BrainCircuit className="w-6 h-6 text-white" />
          </div>
          {!isCollapsed && (
            <span className="font-black text-2xl tracking-tighter text-white uppercase mt-1 animate-in fade-in slide-in-from-left-2 duration-500">
              Nalara
            </span>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto no-scrollbar">
          <GlobalNav isCollapsed={isCollapsed} />
        </div>
        
        <div className={`p-4 border-t border-white/5 ${isCollapsed ? "flex justify-center" : ""}`}>
          <button
            onClick={() => setIsStoreOpen(true)}
            className={`group cursor-pointer transition-all duration-300 w-full ${
              isCollapsed
                ? "flex items-center justify-center w-11 h-11 rounded-2xl hover:bg-white/10"
                : "flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/5 border border-white/8 hover:bg-white/10"
            }`}
          >
            {isCollapsed ? (
              <span className="text-xl leading-none">💎</span>
            ) : (
              <>
                <span className="text-xl leading-none shrink-0">💎</span>
                <div className="text-left min-w-0">
                  <p className="text-[10px] font-bold text-indigo-300/70 uppercase tracking-widest leading-none mb-0.5">
                    Gems
                  </p>
                  <p className="text-sm font-black text-white truncate">
                    {userProfile?.gems?.toLocaleString() || 0}
                  </p>
                </div>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden bg-[#faf8ff]">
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
        style={{ backgroundColor: '#131b2e' }}
        className="lg:hidden fixed bottom-0 left-0 right-0 bg-opacity-95 backdrop-blur-xl border-t border-white/10 rounded-t-[2.5rem] shadow-[0_-20px_40px_rgba(0,0,0,0.4)] z-[100] pb-safe"
      >
        {/* Gems strip — tap to open store */}
        <button
          onClick={() => setIsStoreOpen(true)}
          className="w-full flex items-center justify-between px-6 pt-3.5 pb-1 group"
        >
          <div className="flex items-center gap-2">
            <span className="text-base leading-none">💎</span>
            <span className="font-black text-white text-sm tabular-nums">
              {userProfile?.gems?.toLocaleString() ?? 0}
            </span>
            <span className="text-indigo-300/50 text-[10px] font-bold uppercase tracking-wider ml-1">
              Gems
            </span>
          </div>
          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest group-hover:text-indigo-300 transition-colors">
            Store →
          </span>
        </button>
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
