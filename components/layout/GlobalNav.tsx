"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Swords,
  User,
  ShieldCheck,
  CreditCard,
  BrainCircuit,
} from "lucide-react";
import { Flash, Gym } from "iconoir-react";
import { useAdmin } from "@/hooks/use-admin";

export default function GlobalNav({
  isMobile = false,
  isCollapsed = false,
}: {
  isMobile?: boolean;
  isCollapsed?: boolean;
}) {
  const pathname = usePathname();
  const { isAdmin } = useAdmin();

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Learn", href: "/learn", icon: BookOpen },
    { name: "Practice", href: "/practice", icon: Gym },
    { name: "Asisten UTBK", href: "/assistant", icon: BrainCircuit },
    { name: "Paket Langganan", href: "/subscription", icon: CreditCard },
    { name: "1v1 Duel", href: "/duel", icon: Swords },
    ...(isAdmin ? [{ name: "Admin", href: "/admin", icon: ShieldCheck }] : []),
  ];

  // Mobile nav: max 5 item agar tidak crowded (44px minimum tap target)
  const mobileNavItems = [
    { name: "Home",     href: "/dashboard", icon: LayoutDashboard, highlight: false },
    { name: "Learn",    href: "/learn",     icon: BookOpen,        highlight: false },
    { name: "Duel",     href: "/duel",      icon: Swords,           highlight: true  },
    { name: "Practice", href: "/practice",  icon: Gym,              highlight: false },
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
                    ? "bg-[#22C55E] shadow-[0_0_20px_rgba(34,197,94,0.5)]"
                    : "bg-[#22C55E]/25"
                  : isActive
                  ? "bg-white/15"
                  : ""}
                ${isActive ? "scale-105" : ""}
              `}>
                <Icon strokeWidth={1.8} aria-hidden="true" className={`w-5 h-5 transition-colors ${
                  item.highlight
                    ? "text-green-200"
                    : isActive
                    ? "text-[#22C55E] drop-shadow-[0_0_6px_rgba(34,197,94,0.7)]"
                    : "text-white/40"
                }`} />
              </div>
              <span className={`text-[10px] font-bold leading-none transition-colors ${
                isActive ? "text-[#22C55E]" : "text-white/35"
              }`}>
                {item.name}
              </span>
            </Link>
          );
        })}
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
                ? "bg-[#22C55E] shadow-[0_0_18px_rgba(34,197,94,0.25)] text-white"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Icon strokeWidth={1.8} aria-hidden="true" className="w-[18px] h-[18px] shrink-0" />
            {!isCollapsed && <span className="truncate text-sm">{item.name}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
