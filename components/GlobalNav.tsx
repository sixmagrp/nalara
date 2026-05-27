"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  BookOpen, 
  Swords, 
  Trophy, 
  User,
  Zap,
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
    { name: "1v1 Duel", href: "/duel", icon: Zap },
    { name: "Try Out", href: "/tryout", icon: Trophy },
    { name: "Profile", href: "/profile", icon: User },
    ...(isAdmin ? [{ name: "Admin", href: "/admin", icon: ShieldCheck }] : []),
  ];

  // Mobile nav: max 5 item agar tidak crowded (44px minimum tap target)
  const mobileNavItems = [
    { name: "Home",     href: "/dashboard", icon: LayoutDashboard, highlight: false },
    { name: "Practice", href: "/practice",  icon: Swords,          highlight: false },
    { name: "Duel",     href: "/duel",      icon: Zap,             highlight: true  },
    { name: "Try Out",  href: "/tryout",    icon: Trophy,          highlight: false },
    { name: "Profile",  href: "/profile",   icon: User,            highlight: false },
  ];

  if (isMobile) {
    return (
      <nav className="flex items-center justify-around px-1 pt-2 pb-1">
        {mobileNavItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className="flex flex-col items-center gap-0.5 min-w-[56px] min-h-[52px] justify-center touch-tap"
            >
              <div className={`
                w-10 h-10 flex items-center justify-center rounded-2xl transition-all duration-200
                ${item.highlight
                  ? isActive
                    ? "bg-indigo-600 shadow-[0_0_20px_rgba(79,70,229,0.55)]"
                    : "bg-indigo-600/25"
                  : isActive
                  ? "bg-white/10"
                  : ""}
                ${isActive ? "scale-105" : ""}
              `}>
                <Icon className={`w-5 h-5 transition-colors ${
                  item.highlight
                    ? "text-indigo-300"
                    : isActive
                    ? "text-indigo-400 drop-shadow-[0_0_6px_rgba(129,140,248,0.7)]"
                    : "text-indigo-200/45"
                }`} />
              </div>
              <span className={`text-[10px] font-bold leading-none transition-colors ${
                isActive ? "text-indigo-400" : "text-indigo-200/40"
              }`}>
                {item.name}
              </span>
            </Link>
          );
        })}
        <button
          onClick={onDiamondClick}
          className="flex flex-col items-center gap-0.5 min-w-[56px] min-h-[52px] justify-center touch-tap"
        >
          <div className="w-10 h-10 flex items-center justify-center">
            <span className="text-[22px] leading-none">💎</span>
          </div>
          <span className="text-[10px] font-bold leading-none text-indigo-200/40">Store</span>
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
            className={`flex items-center rounded-xl transition-all duration-200 font-semibold ${
              isCollapsed ? "justify-center px-0 py-3.5" : "gap-3.5 px-4 py-3"
            } ${
              isActive
                ? "bg-indigo-600 shadow-[0_0_18px_rgba(79,70,229,0.40)] text-white"
                : "text-slate-400 hover:bg-white/8 hover:text-slate-200"
            }`}
          >
            <Icon className="w-[18px] h-[18px] shrink-0" />
            {!isCollapsed && <span className="truncate text-sm">{item.name}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
