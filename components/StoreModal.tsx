"use client";

import { useState } from "react";
import { X, Zap, Crown, Sparkles, CreditCard, CheckCircle2, ShoppingBag, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { CARD_THEMES, DIAMOND_PACKS } from "@/lib/store";
import { useAuth } from "@/components/AuthProvider";
import { playSound } from "@/lib/audio";

interface StoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: any;
  uid: string;
}

export default function StoreModal({ isOpen, onClose, userProfile, uid }: StoreModalProps) {
  const [activeTab, setActiveTab] = useState<"topup" | "themes">("topup");
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const gems = userProfile?.gems || 0;
  const userLevel = userProfile?.currentLevel || userProfile?.current_level || 1;
  const unlockedThemes = userProfile?.inventory?.unlockedThemes || ["default"];

  const { user, metadata, updateProfile } = useAuth();

  const handleTopUp = async (amount: number) => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const currentGems = metadata?.gems || 0;
      await updateProfile({ gems: currentGems + amount });
      playSound("levelup");
      setSuccessMsg(`Succesfully added ${amount} Diamonds!`);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBuyTheme = async (theme: typeof CARD_THEMES[0]) => {
    if (!user) return;
    if (gems < theme.price) return;
    setIsProcessing(true);
    try {
      const currentGems = metadata?.gems || 0;
      const currentInventory = metadata?.inventory || { streakFreezes: 0, unlockedThemes: ["default"] };
      const currentThemes = currentInventory.unlockedThemes || ["default"];

      await updateProfile({
        gems: currentGems - theme.price,
        inventory: {
          ...currentInventory,
          unlockedThemes: [...currentThemes, theme.id],
        },
      });
      playSound("levelup");
      setSuccessMsg(`Unlocked ${theme.name}!`);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0a0b1e]/80 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-2xl bg-white rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="p-8 bg-[#22C55E] text-white flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-3xl font-black tracking-tight flex items-center gap-3">
                  <ShoppingBag className="w-8 h-8" /> Scholar Store
                </h2>
                <div className="flex items-center gap-2 mt-1 text-green-100 font-bold">
                  <span className="text-xl">💎</span>
                  <span className="text-lg">{gems.toLocaleString()} Diamonds</span>
                </div>
              </div>
              <button onClick={onClose} className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex p-2 bg-slate-100 mx-8 mt-6 rounded-2xl shrink-0">
              <button
                onClick={() => setActiveTab("topup")}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === "topup" ? "bg-white text-[#22C55E] shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                Diamond Top-Up
              </button>
              <button
                onClick={() => setActiveTab("themes")}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === "themes" ? "bg-white text-[#22C55E] shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                Card Themes
              </button>
            </div>

            {/* Success Toast */}
            <AnimatePresence>
              {successMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="mx-8 mt-4 p-4 bg-green-50 text-green-700 border border-green-100 rounded-2xl flex items-center gap-3 font-bold"
                >
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  {successMsg}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Content */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-8 pt-4">
              {activeTab === "topup" ? (
                <div className="relative">
                  <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                    <div className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full border border-[#bbf7d0] shadow-xl self-start mt-20">
                      <p className="text-xs font-black text-[#22C55E] uppercase tracking-widest flex items-center gap-2">
                        <Zap className="w-4 h-4 animate-pulse" /> Integration in Progress
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {DIAMOND_PACKS.map((pack) => (
                    <div key={pack.id} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 opacity-60 grayscale-[0.5] flex items-center justify-between group cursor-not-allowed">
                      <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 bg-${pack.color}-50 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-105 transition-transform`}>
                          💎
                        </div>
                        <div>
                          <p className="text-xl font-black text-slate-900">{pack.amount}</p>
                          <p className="text-xs font-bold text-slate-400">Diamonds</p>
                        </div>
                      </div>
                      <div className="text-[10px] font-black text-[#22C55E] bg-[#DCFCE7] px-3 py-1.5 rounded-full uppercase tracking-widest border border-[#bbf7d0]">
                        Coming Soon
                      </div>
                    </div>
                  ))}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {CARD_THEMES.map((theme) => {
                    const isOwned = unlockedThemes.includes(theme.id);
                    const isLevelLocked = theme.levelRequired > 0 && userLevel < theme.levelRequired;
                    const isApexFree = theme.id === "apex" && !isLevelLocked; // free when level reached
                    const canAfford = gems >= theme.price;

                    return (
                      <div
                        key={theme.id}
                        className={`p-6 bg-white rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-all ${isLevelLocked ? 'border-slate-100 opacity-60' : 'border-slate-100 hover:shadow-lg'}`}
                      >
                        <div className="flex items-center gap-5">
                          <div className={`relative w-20 h-14 rounded-2xl ${theme.className} shadow-inner shrink-0`}>
                            {isLevelLocked && (
                              <div className="absolute inset-0 rounded-2xl bg-black/50 flex items-center justify-center">
                                <Lock className="w-5 h-5 text-white/80" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-black text-slate-900 text-lg">{theme.name}</h4>
                              {theme.levelRequired > 0 && (
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${isLevelLocked ? 'bg-slate-100 text-slate-500' : 'bg-[#DCFCE7] text-[#15803d]'}`}>
                                  Lv. {theme.levelRequired}+
                                </span>
                              )}
                              {theme.id === "apex" && (
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                                  👑 EARNED
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-slate-500 font-medium">{theme.description}</p>
                            {isLevelLocked && (
                              <p className="text-xs text-orange-500 font-bold mt-0.5">
                                Butuh Level {theme.levelRequired} — kamu Level {userLevel}
                              </p>
                            )}
                          </div>
                        </div>

                        {isOwned ? (
                          <div className="flex items-center gap-2 text-green-600 font-black text-xs uppercase tracking-widest px-4 py-2 bg-green-50 rounded-full shrink-0">
                            <CheckCircle2 className="w-4 h-4" /> Owned
                          </div>
                        ) : isLevelLocked ? (
                          <div className="flex items-center gap-2 text-slate-400 font-black text-xs uppercase tracking-widest px-4 py-2 bg-slate-100 rounded-full shrink-0">
                            <Lock className="w-4 h-4" /> Lv. {theme.levelRequired}
                          </div>
                        ) : isApexFree ? (
                          <Button
                            disabled={isProcessing}
                            onClick={() => handleBuyTheme(theme)}
                            className="rounded-xl px-6 py-3 h-auto text-sm font-black shrink-0 bg-amber-400 hover:bg-amber-500 text-white"
                          >
                            👑 Klaim Gratis
                          </Button>
                        ) : (
                          <Button
                            disabled={isProcessing || !canAfford}
                            onClick={() => handleBuyTheme(theme)}
                            className={`rounded-xl px-6 py-3 h-auto text-sm font-black shrink-0 ${!canAfford ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : ''}`}
                          >
                            <span className="mr-2">💎</span> {theme.price.toLocaleString()}
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-8 border-t border-slate-100 bg-slate-50 shrink-0 text-center">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                Transactions are simulated for educational purposes
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
