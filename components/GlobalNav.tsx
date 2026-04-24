"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  BookOpen, 
  Swords, 
  Trophy, 
  User,
  BotMessageSquare,
  ShieldCheck
} from "lucide-react";
import { useAdmin } from "@/hooks/use-admin";

export default function GlobalNav({ 
  isMobile = false, 
  isCollapsed = false,
  onDiamondClick
}: { 
  isMobile?: boolean;
  isCollapsed?: boolean;
  onDiamondClick?: () => void;
}) {
  const pathname = usePathname();
  const { isAdmin } = useAdmin();

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Learn", href: "/learn", icon: BookOpen },
    { name: "Practice", href: "/practice", icon: Swords },
    { name: "AI Tutor", href: "/assistant", icon: BotMessageSquare },
    { name: "Try Out", href: "/tryout", icon: Trophy },
    { name: "Profile", href: "/profile", icon: User },
    ...(isAdmin ? [{ name: "Admin", href: "/admin", icon: ShieldCheck }] : []),
  ];

  if (isMobile) {
    return (
      <nav className="flex items-center justify-between px-6 py-4">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={`flex flex-col items-center gap-1 ${isActive ? "text-indigo-400" : "text-indigo-200/50 hover:text-indigo-200"} transition-colors`}
            >
              <div className={`relative ${isActive ? "scale-110" : ""} transition-transform`}>
                <Icon className={`w-6 h-6 ${isActive ? "drop-shadow-[0_0_8px_rgba(129,140,248,0.8)]" : ""}`} />
                {isActive && <div className="absolute -bottom-2 lg:-bottom-3 left-1/2 -translate-x-1/2 w-1 h-1 bg-indigo-400 rounded-full" />}
              </div>
            </Link>
          );
        })}
        <button 
          onClick={onDiamondClick}
          className="flex flex-col items-center gap-1 text-indigo-200/50 hover:text-indigo-200 transition-colors"
        >
          <div className="text-xl">💎</div>
        </button>
      </nav>
    );
  }

  return (
    <nav className={`flex-1 flex flex-col gap-2 py-6 ${isCollapsed ? "px-3" : "px-4"}`}>
      {navItems.map((item) => {
        const isActive = pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link 
            key={item.name} 
            href={item.href}
            title={isCollapsed ? item.name : ""}
            className={`flex items-center rounded-2xl transition-all duration-300 font-bold ${
              isCollapsed ? "justify-center px-0 py-4" : "gap-4 px-4 py-3.5"
            } ${
              isActive 
                ? "bg-indigo-600 shadow-[0_0_20px_rgba(79,70,229,0.4)] text-white" 
                : "text-indigo-200/50 hover:bg-white/10 hover:text-indigo-100"
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? "" : "opacity-70"} shrink-0`} />
            {!isCollapsed && <span className="truncate">{item.name}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
