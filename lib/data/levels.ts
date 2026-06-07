/**
 * Scholar Levels — shared between dashboard and mastery pages.
 */

export interface Level {
  id: number;
  name: string;
  icon: string;
  prerequisites: string;
  benefits: string;
}

export const LEVELS: Level[] = [
  { id: 1,  name: "Foundations",   icon: "🌱", prerequisites: "None",           benefits: "Unlock basic arithmetic and logic puzzles." },
  { id: 2,  name: "Orbitals",      icon: "🛰️", prerequisites: "Level 1 Mastery", benefits: "Unlock algebra fundamentals and geometric intuition." },
  { id: 3,  name: "Singularity",   icon: "🕳️", prerequisites: "Level 2 Mastery", benefits: "Unlock advanced calculus and complex number systems." },
  { id: 4,  name: "Galactic Core", icon: "⚛️", prerequisites: "Level 3 Mastery", benefits: "Unlock quantum mechanics and particle physics models." },
  { id: 5,  name: "Nebula Flux",   icon: "☁️", prerequisites: "Level 4 Mastery", benefits: "Unlock fluid dynamics and atmospheric modeling." },
  { id: 6,  name: "Pulsar Pulse",  icon: "⚡", prerequisites: "Level 5 Mastery", benefits: "Unlock signal processing and information theory." },
  { id: 7,  name: "Event Horizon", icon: "🌌", prerequisites: "Level 6 Mastery", benefits: "Unlock general relativity and spacetime geometry." },
  { id: 8,  name: "Supernova",     icon: "💥", prerequisites: "Level 7 Mastery", benefits: "Unlock nuclear physics and stellar evolution." },
  { id: 9,  name: "Quasar",        icon: "💎", prerequisites: "Level 8 Mastery", benefits: "Unlock high-energy astrophysics and cosmic rays." },
  { id: 10, name: "The Apex",      icon: "👑", prerequisites: "Level 9 Mastery", benefits: "Unlock grand unified theories and ultimate mastery." },
];
