"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, Check, Sparkles, Trophy, Palette } from "lucide-react";
import Link from "next/link";
import StudentCard from "@/components/StudentCard";
import { CARD_THEMES } from "@/lib/store";
import { BADGE_REGISTRY, evaluateUnlockedBadges } from "@/lib/badges";
import { playSound } from "@/lib/audio";

export default function CardCustomizationPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [selectedTheme, setSelectedTheme] = useState("default");
  const [selectedBadges, setSelectedBadges] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push("/auth");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      const userRef = doc(db, "users", user.uid);
      const unsubscribe = onSnapshot(userRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setUserProfile(data);
          setSelectedTheme(data.cardConfig?.themeId || "default");
          setSelectedBadges(data.cardConfig?.badgeIds || []);
        }
      });
      return () => unsubscribe();
    }
  }, [user]);

  const unlockedBadges = evaluateUnlockedBadges(userProfile);
  const unlockedThemes = userProfile?.inventory?.unlockedThemes || ["default"];

  const handleToggleBadge = (badgeId: string) => {
    if (selectedBadges.includes(badgeId)) {
      setSelectedBadges(prev => prev.filter(id => id !== badgeId));
    } else {
      if (selectedBadges.length >= 3) {
        playSound("wrong");
        return;
      }
      setSelectedBadges(prev => [...prev, badgeId]);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        "cardConfig.themeId": selectedTheme,
        "cardConfig.badgeIds": selectedBadges
      });
      playSound("levelup");
      router.push("/profile");
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading || !user || !userProfile) return null;

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/profile" className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors font-bold group">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </div>
          Back to Profile
        </Link>
        <Button 
          onClick={handleSave} 
          disabled={isSaving}
          className="rounded-2xl px-8 py-6 h-auto text-lg font-black shadow-lg shadow-indigo-100"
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

          <Card className="p-6 bg-indigo-50 border-indigo-100 border-dashed border-2 rounded-[2rem]">
            <div className="flex items-center gap-4 text-indigo-700">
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
              <Palette className="w-5 h-5 text-indigo-600" />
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
                      isSelected ? "border-indigo-600 scale-95 shadow-lg" : "border-transparent hover:scale-105"
                    } ${!isUnlocked ? "opacity-30 cursor-not-allowed grayscale" : ""}`}
                  >
                    <div className={`absolute inset-0 ${theme.className}`} />
                    <div className="absolute inset-0 bg-black/20 flex flex-col items-center justify-center p-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-white text-center">{theme.name}</span>
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
              <Link href="/dashboard" className="aspect-[1.5/1] rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-indigo-500 hover:border-indigo-300 transition-all">
                <span className="text-2xl">🏪</span>
                <span className="text-[10px] font-bold uppercase tracking-widest">Buy More</span>
              </Link>
            </div>
          </section>

          {/* Badge Picker */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-indigo-600" />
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
                    className={`p-4 rounded-2xl border-4 transition-all flex flex-col items-center gap-2 ${
                      isSelected 
                        ? "border-indigo-600 bg-indigo-50 shadow-md" 
                        : "border-slate-100 bg-white hover:border-indigo-200"
                    } ${!isUnlocked ? "opacity-20 cursor-not-allowed" : ""}`}
                  >
                    <span className="text-3xl">{badge.icon}</span>
                    <span className="text-[8px] font-black uppercase text-center tracking-tighter leading-none">{badge.title}</span>
                    {isSelected && (
                      <div className="absolute top-1 right-1 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center">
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
