import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: "indigo" | "emerald" | "amber" | "red" | "violet" | "cyan";
  trend?: string;
  trendUp?: boolean;
}

const COLOR_MAP = {
  indigo: {
    bg: "bg-indigo-500/10",
    icon: "text-indigo-400",
    border: "border-indigo-500/20",
    glow: "shadow-indigo-900/30",
  },
  emerald: {
    bg: "bg-emerald-500/10",
    icon: "text-emerald-400",
    border: "border-emerald-500/20",
    glow: "shadow-emerald-900/30",
  },
  amber: {
    bg: "bg-amber-500/10",
    icon: "text-amber-400",
    border: "border-amber-500/20",
    glow: "shadow-amber-900/30",
  },
  red: {
    bg: "bg-red-500/10",
    icon: "text-red-400",
    border: "border-red-500/20",
    glow: "shadow-red-900/30",
  },
  violet: {
    bg: "bg-violet-500/10",
    icon: "text-violet-400",
    border: "border-violet-500/20",
    glow: "shadow-violet-900/30",
  },
  cyan: {
    bg: "bg-cyan-500/10",
    icon: "text-cyan-400",
    border: "border-cyan-500/20",
    glow: "shadow-cyan-900/30",
  },
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  color,
  trend,
  trendUp,
}: StatCardProps) {
  const colors = COLOR_MAP[color];

  return (
    <div
      className={`bg-white/5 border ${colors.border} rounded-2xl p-6 flex flex-col gap-4 hover:bg-white/8 transition-all shadow-lg ${colors.glow}`}
    >
      <div className="flex items-center justify-between">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors.bg}`}>
          <Icon className={`w-5 h-5 ${colors.icon}`} />
        </div>
        {trend && (
          <span
            className={`text-xs font-bold px-2 py-1 rounded-full ${
              trendUp
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-red-500/10 text-red-400"
            }`}
          >
            {trendUp ? "▲" : "▼"} {trend}
          </span>
        )}
      </div>
      <div>
        <p className="text-3xl font-black text-white tracking-tight">
          {typeof value === "number" ? value.toLocaleString() : value}
        </p>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">
          {label}
        </p>
      </div>
    </div>
  );
}
