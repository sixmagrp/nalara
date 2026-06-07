export interface CardTheme {
  id: string;
  name: string;
  price: number;
  description: string;
  previewColor: string;
  className: string;
  /** Minimum level required to purchase. 0 = no restriction. */
  levelRequired: number;
}

export const CARD_THEMES: CardTheme[] = [
  {
    id: "default",
    name: "Deep Forest",
    price: 0,
    description: "The classic Nalara look. Professional and focused.",
    previewColor: "#1A2E1F",
    className: "bg-[#1A2E1F]",
    levelRequired: 0,
  },
  {
    id: "cosmic",
    name: "Cosmic Voyage",
    price: 500,
    description: "Journey through the mathematical stars.",
    previewColor: "#4f46e5",
    className: "bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900",
    levelRequired: 3,
  },
  {
    id: "obsidian",
    name: "Obsidian Glass",
    price: 750,
    description: "Sleek, transparent, and undeniably modern.",
    previewColor: "#0f172a",
    className: "bg-slate-900/90 backdrop-blur-xl border border-white/20",
    levelRequired: 5,
  },
  {
    id: "aurelian",
    name: "Aurelian Gold",
    price: 1000,
    description: "For the top 1% of scholars. Pure luxury.",
    previewColor: "#d97706",
    className: "bg-gradient-to-br from-amber-600 via-yellow-500 to-amber-700",
    levelRequired: 8,
  },
  {
    id: "nebula",
    name: "Nebula Flux",
    price: 1200,
    description: "The energy of creation in your hands.",
    previewColor: "#db2777",
    className: "bg-gradient-to-tr from-pink-600 via-indigo-600 to-cyan-500",
    levelRequired: 10,
  },
  {
    id: "void",
    name: "Void Walker",
    price: 2000,
    description: "Beyond light, beyond reason. Reserved for the elite.",
    previewColor: "#000000",
    className: "bg-gradient-to-br from-black via-slate-950 to-zinc-900 border border-violet-500/30",
    levelRequired: 15,
  },
  {
    id: "apex",
    name: "The Apex",
    price: 0,
    description: "Earned, not bought. Only scholars at Level 20 may wield this.",
    previewColor: "#fbbf24",
    className: "bg-gradient-to-br from-yellow-300 via-amber-400 to-orange-500",
    levelRequired: 20,
  },
];

export const DIAMOND_PACKS = [
  { id: "pack_1", amount: 100, price: "$0.99", color: "blue" },
  { id: "pack_2", amount: 500, price: "$3.99", color: "emerald" },
  { id: "pack_3", amount: 1200, price: "$7.99", color: "violet" },
  { id: "pack_4", amount: 3000, price: "$14.99", color: "amber" },
];
