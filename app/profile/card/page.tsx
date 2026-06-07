"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, Check, Sparkles, Trophy, Palette } from "lucide-react";
import Link from "next/link";
import StudentCard from "@/components/StudentCard";
import { CARD_THEMES } from "@/lib/store";
import { BADGE_REGISTRY, evaluateUnlockedBadges } from "@/lib/badges";
import { playSound } from "@/lib/audio";

export default function CardCustomizationPage() {
  const { user, metadata, loading: authLoading, updateProfile } = useAuth();
  const router = useRouter();
  const [selectedTheme, setSelectedTheme] = useState("default");
  const [selectedBadges, setSelectedBadges] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [badgeLimitToast, setBadgeLimitToast] = useState(false);

  const userProfile = metadata;

  useEffect(() => {
    if (!authLoading && !user) router.push("/auth");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (metadata) {
      setSelectedTheme(metadata.cardConfig?.themeId || "default");
      setSelectedBadges(metadata.cardConfig?.badgeIds || []);
    }
  }, [metadata]);

  const unlockedBadges = evaluateUnlockedBadges(userProfile);
  const unlockedThemes = userProfile?.inventory?.unlockedThemes || ["default"];

  const handleToggleBadge = (badgeId: string) => {
    if (selectedBadges.includes(badgeId)) {
      setSelectedBadges(prev => prev.filter(id => id !== badgeId));
    } else {
      if (selectedBadges.length >= 3) {
        playSound("wrong");
        setBadgeLimitToast(true);
        setTimeout(() => setBadgeLimitToast(false), 2500);
        return;
      }
      setSelectedBadges(prev => [...prev, badgeId]);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await updateProfile({
        cardConfig: { themeId: selectedTheme, badgeIds: selectedBadges },
      });
      playSound("levelup");
      router.push("/profile");
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading || !user || !userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#22C55E] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
      {badgeLimitToast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-red-500 text-white text-sm font-bold px-5 py-3 rounded-2xl shadow-lg">
          Maksimal 3 badge yang bisa dipilih
        </div>
      )}
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/profile" className="flex items-center gap-2 text-slate-500 hover:text-[#22C55E] transition-colors font-bold group">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-[#DCFCE7] transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </div>
          Back to Profile
        </Link>
        <Button 
          onClick={handleSave} 
          disabled={isSaving}
          className="rounded-2xl px-8 py-6 h-auto text-lg font-black shadow-lg shadow-green-100"
        >
          Save Identity Card
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Left Col: Preview */}
        <div className="space-y-8 sticky top-10">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Scholar Card</h1>
            <p className="text-slate-500 font-medium">Preview your official Nalara identification</p>
          </div>
          
          <div className="flex justify-center lg:justify-start">
            <StudentCard 
              user={user} 
              userProfile={userProfile} 
              themeId={selectedTheme} 
              selectedBadges={selectedBadges} 
            />
          </div>

          <Card className="p-6 bg-[#DCFCE7] border-[#bbf7d0] border-dashed border-2 rounded-[2rem]">
            <div className="flex items-center gap-4 text-[#16A34A]">
              <Sparkles className="w-6 h-6 shrink-0" />
              <p className="text-sm font-bold leading-relaxed">
                Your card is visible on the leaderboard and global profile. Choose your best achievements to showcase!
              </p>
            </div>
          </Card>
        </div>

        {/* Right Col: Customization */}
        <div className="space-y-12 pb-20">
          {/* Theme Picker */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-[#22C55E]" />
              <h3 className="text-xl font-bold text-slate-900">Card Background</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {CARD_THEMES.map((theme) => {
                const isUnlocked = unlockedThemes.includes(theme.id);
                const isSelected = selectedTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    disabled={!isUnlocked}
                    onClick={() => setSelectedTheme(theme.id)}
                    className={`relative aspect-[1.5/1] rounded-2xl overflow-hidden border-4 transition-all ${
                      isSelected ? "border-[#22C55E] scale-95 shadow-lg" : "border-transparent hover:scale-105"
                    } ${!isUnlocked ? "opacity-30 cursor-not-allowed grayscale" : ""}`}
                  >
                    <div className={`absolute inset-0 ${theme.className}`} />
                    <div className="absolute inset-0 bg-black/20 flex flex-col items-center justify-center p-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-white text-center">{theme.name}</span>
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-6 h-6 bg-[#22C55E] rounded-full flex items-center justify-center shadow-lg">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
              <Link href="/dashboard" className="aspect-[1.5/1] rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-[#22C55E] hover:border-[#22C55E]/50 transition-all">
                <span className="text-2xl">🏪</span>
                <span className="text-[10px] font-bold uppercase tracking-widest">Buy More</span>
              </Link>
            </div>
          </section>

          {/* Badge Picker */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#22C55E]" />
              <h3 className="text-xl font-bold text-slate-900">Showcase Badges ({selectedBadges.length}/3)</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {BADGE_REGISTRY.map((badge) => {
                const isUnlocked = unlockedBadges.includes(badge.id);
                const isSelected = selectedBadges.includes(badge.id);
                return (
                  <button
                    key={badge.id}
                    disabled={!isUnlocked}
                    onClick={() => handleToggleBadge(badge.id)}
                    className={`relative p-4 rounded-2xl border-4 transition-all flex flex-col items-center gap-2 ${
                      isSelected
                        ? "border-[#22C55E] bg-[#DCFCE7] shadow-md"
                        : "border-slate-100 bg-white hover:border-[#22C55E]/40"
                    } ${!isUnlocked ? "opacity-20 cursor-not-allowed" : ""}`}
                  >
                    <span className="text-3xl">{badge.icon}</span>
                    <span className="text-[8px] font-black uppercase text-center tracking-tighter leading-none">{badge.title}</span>
                    {isSelected && (
                      <div className="absolute top-1 right-1 w-5 h-5 bg-[#22C55E] rounded-full flex items-center justify-center">
                        <Check className="w-2 h-2 text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
