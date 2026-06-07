export type BadgeTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Cosmic';
export type BadgeCategory = 'Streak' | 'Economy' | 'Level' | 'Grind' | 'Accuracy' | 'Mastery' | 'Tryout' | 'Secret';

export interface BadgeConfig {
  id: string;
  title: string;
  description: string;
  tier: BadgeTier;
  category: BadgeCategory;
  requirementHtml: string;
  icon: string; // Emoji representing the badge
}

export const BADGE_REGISTRY: BadgeConfig[] = [
  // A. Streak
  { id: "streak_1", title: "The Spark", description: "You've proven you can show up.", tier: "Bronze", category: "Streak", requirementHtml: "Reach a <strong>3-Day</strong> streak", icon: "✨" },
  { id: "streak_2", title: "The Fire Starter", description: "Consistency is your weapon.", tier: "Silver", category: "Streak", requirementHtml: "Reach a <strong>10-Day</strong> streak", icon: "🔥" },
  { id: "streak_3", title: "The Phoenix Fire", description: "Rising above the rest, day by day.", tier: "Gold", category: "Streak", requirementHtml: "Reach a <strong>25-Day</strong> streak", icon: "🦅" },
  { id: "streak_4", title: "Eternal Flame", description: "Nothing can extinguish your drive.", tier: "Platinum", category: "Streak", requirementHtml: "Reach a <strong>100-Day</strong> streak", icon: "☄️" },
  { id: "streak_5", title: "Sun God", description: "You are the center of the Nalara universe.", tier: "Cosmic", category: "Streak", requirementHtml: "Reach a <strong>365-Day</strong> streak", icon: "☀️" },

  // B. Economy (Gems)
  { id: "gems_1", title: "Coin Collector", description: "A healthy start to your fortune.", tier: "Bronze", category: "Economy", requirementHtml: "Accumulate <strong>500 💎</strong>", icon: "🪙" },
  { id: "gems_2", title: "Treasure Hunter", description: "Diving deep for the rarest rewards.", tier: "Silver", category: "Economy", requirementHtml: "Accumulate <strong>2,000 💎</strong>", icon: "🗺️" },
  { id: "gems_3", title: "Vault Keeper", description: "Your wealth is legendary.", tier: "Gold", category: "Economy", requirementHtml: "Accumulate <strong>10,000 💎</strong>", icon: "🗝️" },
  { id: "gems_4", title: "Diamond Tycoon", description: "Controlling the Nalara economy.", tier: "Platinum", category: "Economy", requirementHtml: "Accumulate <strong>50,000 💎</strong>", icon: "💎" },
  { id: "gems_5", title: "The Alchemist", description: "Turning math into pure gold.", tier: "Cosmic", category: "Economy", requirementHtml: "Accumulate <strong>100,000 💎</strong>", icon: "⚗️" },

  // C. Level
  { id: "level_1", title: "Novice Scholar", description: "The beginning of a long journey.", tier: "Bronze", category: "Level", requirementHtml: "Reach <strong>Level 2</strong>", icon: "📜" },
  { id: "level_2", title: "Adept Thinker", description: "Your mind is sharpening.", tier: "Silver", category: "Level", requirementHtml: "Reach <strong>Level 5</strong>", icon: "🧠" },
  { id: "level_3", title: "Logic Master", description: "Bridging the gap between theory and reality.", tier: "Gold", category: "Level", requirementHtml: "Reach <strong>Level 10</strong>", icon: "🧩" },
  { id: "level_4", title: "Calculus God", description: "Derivatives bow down to you.", tier: "Platinum", category: "Level", requirementHtml: "Reach <strong>Level 15</strong>", icon: "🔱" },
  { id: "level_5", title: "Cosmic Entity", description: "You have ascended mortal mathematics.", tier: "Cosmic", category: "Level", requirementHtml: "Reach <strong>Level 20</strong>", icon: "🌌" },

  // D. Grind (Questions)
  { id: "grind_1", title: "First Steps", description: "Every journey begins with a single step.", tier: "Bronze", category: "Grind", requirementHtml: "Solve <strong>10</strong> Questions", icon: "🚶" },
  { id: "grind_2", title: "Century Mark", description: "100 problems, 0 excuses.", tier: "Silver", category: "Grind", requirementHtml: "Solve <strong>100</strong> Questions", icon: "💯" },
  { id: "grind_3", title: "Marathon Runner", description: "Stamina and endurance are key.", tier: "Gold", category: "Grind", requirementHtml: "Solve <strong>500</strong> Questions", icon: "🏃" },
  { id: "grind_4", title: "The Machine", description: "Calculations run in your veins.", tier: "Platinum", category: "Grind", requirementHtml: "Solve <strong>2,500</strong> Questions", icon: "⚙️" },
  { id: "grind_5", title: "Omniscient", description: "You have seen every permutation of logic.", tier: "Cosmic", category: "Grind", requirementHtml: "Solve <strong>10,000</strong> Questions", icon: "👁️" },

  // E. Accuracy
  { id: "acc_1", title: "Sharp Eye", description: "Precision matters.", tier: "Silver", category: "Accuracy", requirementHtml: "Maintain <strong>>70%</strong> Accuracy", icon: "👁️‍🗨️" },
  { id: "acc_2", title: "Bullseye", description: "Rarely missing the mark.", tier: "Gold", category: "Accuracy", requirementHtml: "Maintain <strong>>85%</strong> Accuracy", icon: "🎯" },
  { id: "acc_3", title: "Flawless Logic", description: "Perfection is your standard.", tier: "Cosmic", category: "Accuracy", requirementHtml: "Maintain <strong>>95%</strong> Accuracy", icon: "📐" },

  // F. Mastery
  { id: "mast_1", title: "Curious Mind", description: "Testing the waters of understanding.", tier: "Bronze", category: "Mastery", requirementHtml: "Reach <strong>10%</strong> Mastery", icon: "🔍" },
  { id: "mast_2", title: "Deep Diver", description: "Plunging into complex theorems.", tier: "Silver", category: "Mastery", requirementHtml: "Reach <strong>50%</strong> Mastery", icon: "🤿" },
  { id: "mast_3", title: "Professor", description: "You could teach a class on this.", tier: "Gold", category: "Mastery", requirementHtml: "Reach <strong>80%</strong> Mastery", icon: "🎓" },
  { id: "mast_4", title: "The Apex", description: "Absolute dominion over the domain.", tier: "Cosmic", category: "Mastery", requirementHtml: "Reach <strong>100%</strong> Mastery", icon: "🏔️" },

  // G. Tryout
  { id: "try_1", title: "Challenger", description: "Stepping into the arena.", tier: "Bronze", category: "Tryout", requirementHtml: "Unlock <strong>1 Premium Try Out</strong>", icon: "⚔️" },
  { id: "try_2", title: "Competitor", description: "Holding your own under pressure.", tier: "Silver", category: "Tryout", requirementHtml: "Score <strong>>600</strong> in Try Out", icon: "🥊" },
  { id: "try_3", title: "Elite Scholar", description: "In the upper percentiles.", tier: "Gold", category: "Tryout", requirementHtml: "Score <strong>>800</strong> in Try Out", icon: "🎖️" },
  { id: "try_4", title: "Grandmaster", description: "Near perfect execution.", tier: "Cosmic", category: "Tryout", requirementHtml: "Score <strong>>950</strong> in Try Out", icon: "👑" },

  // H. Secret
  { id: "sec_1", title: "Night Owl", description: "The grind never sleeps.", tier: "Cosmic", category: "Secret", requirementHtml: "Practice between <strong>00:00 - 04:00</strong>", icon: "🦉" },
  { id: "sec_2", title: "Early Bird", description: "Catching the worm while others rest.", tier: "Cosmic", category: "Secret", requirementHtml: "Practice between <strong>04:00 - 07:00</strong>", icon: "🌅" }
];

export const evaluateUnlockedBadges = (userData: any): string[] => {
  if (!userData) return [];
  const earned: string[] = [...(userData.earnedSecretBadges || [])];

  const s = userData.streakCount || 0;
  if (s >= 3) earned.push("streak_1");
  if (s >= 10) earned.push("streak_2");
  if (s >= 25) earned.push("streak_3");
  if (s >= 100) earned.push("streak_4");
  if (s >= 365) earned.push("streak_5");

  const g = userData.gems || 0;
  if (g >= 500) earned.push("gems_1");
  if (g >= 2000) earned.push("gems_2");
  if (g >= 10000) earned.push("gems_3");
  if (g >= 50000) earned.push("gems_4");
  if (g >= 100000) earned.push("gems_5");

  const l = userData.currentLevel || 1;
  if (l >= 2) earned.push("level_1");
  if (l >= 5) earned.push("level_2");
  if (l >= 10) earned.push("level_3");
  if (l >= 15) earned.push("level_4");
  if (l >= 20) earned.push("level_5");

  const q = userData.totalQuestionsDone || 0;
  if (q >= 10) earned.push("grind_1");
  if (q >= 100) earned.push("grind_2");
  if (q >= 500) earned.push("grind_3");
  if (q >= 2500) earned.push("grind_4");
  if (q >= 10000) earned.push("grind_5");

  const a = userData.accuracy || 0;
  if (q >= 50) {
    if (a >= 70) earned.push("acc_1");
    if (a >= 85) earned.push("acc_2");
    if (a >= 95) earned.push("acc_3");
  }

  const m = userData.mastery || 0;
  if (m >= 10) earned.push("mast_1");
  if (m >= 50) earned.push("mast_2");
  if (m >= 80) earned.push("mast_3");
  if (m >= 100) earned.push("mast_4");

  const t = (userData.inventory?.unlockedTryouts || []).length;
  if (t >= 1) earned.push("try_1");
  
  const rawTryoutScores = userData.tryoutScores || userData.preferences?.tryoutScores || {};
  const tryoutScores = Object.values(rawTryoutScores) as number[];
  const maxScore = tryoutScores.length > 0 ? Math.max(...tryoutScores) : 0;
  if (maxScore > 600) earned.push("try_2");
  if (maxScore > 800) earned.push("try_3");
  if (maxScore > 950) earned.push("try_4");

  return Array.from(new Set(earned)); // unique
};
