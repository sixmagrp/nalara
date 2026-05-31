"use client";

import { motion } from "framer-motion";

const DOMAINS = [
  { key: "Penalaran Umum",          label: "P. Umum" },
  { key: "Pengetahuan Kuantitatif", label: "P. Kuantitatif" },
  { key: "Pemahaman Umum",          label: "Pemahaman" },
  { key: "PBM",                     label: "PBM" },
  { key: "Lit. Bahasa Indonesia",   label: "Lit. Indo" },
  { key: "Lit. Bahasa Inggris",     label: "Lit. Ing" },
  { key: "Penalaran Matematika",    label: "P. Mate" },
  { key: "Matematika SMA",          label: "Mat. SMA" },
];

const N = DOMAINS.length;
const CX = 140;
const CY = 140;
const R = 100; // outer radius
const LEVELS = [0.25, 0.5, 0.75, 1];

function polarToXY(angle: number, radius: number) {
  // 0 = top, clockwise
  const rad = (angle - 90) * (Math.PI / 180);
  return {
    x: CX + radius * Math.cos(rad),
    y: CY + radius * Math.sin(rad),
  };
}

function buildPath(values: number[]): string {
  return values
    .map((v, i) => {
      const angle = (360 / N) * i;
      const { x, y } = polarToXY(angle, R * v);
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ") + " Z";
}

interface Props {
  domainProficiency: Record<string, number>;
}

export default function DomainRadarChart({ domainProficiency }: Props) {
  const values = DOMAINS.map(d => Math.min(1, (domainProficiency[d.key] || 0) / 100));
  const dataPath = buildPath(values);

  const strongest = DOMAINS.reduce((best, d, i) =>
    values[i] > values[DOMAINS.indexOf(best)] ? d : best, DOMAINS[0]);
  const weakest = DOMAINS.reduce((weak, d, i) =>
    values[i] < values[DOMAINS.indexOf(weak)] ? d : weak, DOMAINS[0]);

  return (
    <div className="flex flex-col items-center gap-4">
      <svg width={280} height={280} viewBox="0 0 280 280" className="overflow-visible">
        {/* Grid rings */}
        {LEVELS.map((lvl, li) => {
          const pts = DOMAINS.map((_, i) => {
            const { x, y } = polarToXY((360 / N) * i, R * lvl);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          }).join(" ");
          return (
            <polygon
              key={li}
              points={pts}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          );
        })}

        {/* Axis lines */}
        {DOMAINS.map((_, i) => {
          const { x, y } = polarToXY((360 / N) * i, R);
          return (
            <line
              key={i}
              x1={CX} y1={CY}
              x2={x.toFixed(1)} y2={y.toFixed(1)}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          );
        })}

        {/* Data polygon */}
        <motion.path
          d={dataPath}
          fill="rgba(34,197,94,0.18)"
          stroke="#22C55E"
          strokeWidth="2"
          strokeLinejoin="round"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{ transformOrigin: `${CX}px ${CY}px` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />

        {/* Data points */}
        {values.map((v, i) => {
          const angle = (360 / N) * i;
          const { x, y } = polarToXY(angle, R * v);
          return (
            <motion.circle
              key={i}
              cx={x.toFixed(1)} cy={y.toFixed(1)}
              r="4"
              fill="#22C55E"
              stroke="white"
              strokeWidth="1.5"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4 + i * 0.05 }}
            />
          );
        })}

        {/* Labels */}
        {DOMAINS.map((d, i) => {
          const angle = (360 / N) * i;
          const { x, y } = polarToXY(angle, R + 24);
          const val = Math.round((domainProficiency[d.key] || 0));
          const isStrong = d.key === strongest.key;
          const isWeak = d.key === weakest.key && val < 80;
          return (
            <text
              key={i}
              x={x.toFixed(1)} y={y.toFixed(1)}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="9"
              fontWeight="700"
              fill={isStrong ? "#16A34A" : isWeak ? "#ef4444" : "#64748b"}
            >
              <tspan x={x.toFixed(1)} dy="-5">{d.label}</tspan>
              <tspan x={x.toFixed(1)} dy="13" fontSize="10" fontWeight="900">{val}</tspan>
            </text>
          );
        })}

        {/* Center point */}
        <circle cx={CX} cy={CY} r="3" fill="#94a3b8" />
      </svg>

      {/* Legend chips */}
      <div className="flex flex-wrap justify-center gap-2 text-xs">
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#DCFCE7] text-[#15803d] rounded-full font-bold">
          <span>💪</span> Terkuat: {strongest.label}
        </div>
        {values[DOMAINS.indexOf(weakest)] < 0.8 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-red-50 text-red-600 rounded-full font-bold">
            <span>⚠️</span> Fokuskan: {weakest.label}
          </div>
        )}
      </div>
    </div>
  );
}
