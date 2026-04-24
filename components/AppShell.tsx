"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import GlobalNav from "./GlobalNav";
import { BrainCircuit, ChevronLeft } from "lucide-react";
import StoreModal from "./StoreModal";
import { useAuth } from "./AuthProvider";
import { db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";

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

  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isStoreOpen, setIsStoreOpen] = useState(false);

  useEffect(() => {
    if (user) {
      const userRef = doc(db, "users", user.uid);
      const unsubscribe = onSnapshot(userRef, (snap) => {
        if (snap.exists()) setUserProfile(snap.data());
      });
      return () => unsubscribe();
    }
  }, [user]);

  if (isPublicRoute) {
    return <>{children}</>;
  }

  // Prevent hydration flash
  if (!mounted) return (
    <div className="flex bg-[#faf8ff] h-screen w-screen selection:bg-indigo-500/30">
      <div className="w-[280px] bg-[#131b2e] h-full" />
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
          <div 
            onClick={() => setIsStoreOpen(true)}
            className={`bg-white/5 border border-white/10 rounded-2xl p-4 text-center group cursor-pointer hover:bg-white/10 transition-all duration-500 ${isCollapsed ? "w-12 h-12 p-0 flex items-center justify-center border-none shadow-none bg-transparent" : ""}`}>
            {isCollapsed ? (
              <span className="text-xl">💎</span>
            ) : (
              <>
                <div className="w-8 h-8 rounded-full bg-indigo-600/20 flex items-center justify-center mx-auto mb-2 text-xl group-hover:scale-110 transition-transform">💎</div>
                <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest mb-1">Axiom V2.4</p>
                <p className="text-xs font-black text-white">{userProfile?.gems?.toLocaleString() || 0} GEMS</p>
                <div className="h-1 w-12 bg-indigo-600/30 mx-auto rounded-full mt-2" />
              </>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden bg-[#faf8ff]">
        <div className="flex-1 overflow-y-auto scroll-smooth no-scrollbar p-0">
          <main className="w-full min-h-full">
            {children}
          </main>
          
          {/* Mobile Padding Buffer */}
          <div className="h-24 lg:hidden w-full shrink-0" />
        </div>
      </div>

      {/* Bottom Nav (Mobile) */}
      <div 
        style={{ backgroundColor: '#131b2e' }}
        className="lg:hidden fixed bottom-0 left-0 right-0 bg-opacity-95 backdrop-blur-xl border-t border-white/10 rounded-t-[2.5rem] shadow-[0_-20px_40px_rgba(0,0,0,0.4)] z-[100] pb-safe"
      >
        <GlobalNav isMobile onDiamondClick={() => setIsStoreOpen(true)} />
      </div>

      <StoreModal 
        isOpen={isStoreOpen} 
        onClose={() => setIsStoreOpen(false)} 
        userProfile={userProfile} 
        uid={user?.uid || ""} 
      />
    </div>
  );
}
