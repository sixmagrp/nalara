"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import WelcomeCard from "@/components/welcome/WelcomeCard";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

interface WelcomeCardConfig {
  id: string;
  icon: string;
  title: string;
  description: string;
  cta?: {
    label: string;
    href: string;
  };
  secondary?: {
    label: string;
  };
}

interface WelcomePopupProps {
  isDailyChallengePending?: boolean;
  duelInviteCount?: number;
  streakDaysLeft?: number;
  onDismiss?: () => void;
}

export default function WelcomePopup({
  isDailyChallengePending = true,
  duelInviteCount = 0,
  streakDaysLeft = 0,
  onDismiss,
}: WelcomePopupProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cards, setCards] = useState<WelcomeCardConfig[]>([]);
  const [hasNewFeature, setHasNewFeature] = useState(false);
  const [loading, setLoading] = useState(true);
  const portalTarget = typeof document === "undefined" ? null : document.body;

  // Build cards based on conditions
  useEffect(() => {
    let cancelled = false;

    const buildCards = async () => {
      let cardsList: WelcomeCardConfig[] = [];
      let foundNewFeature = false;

      try {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();

        if (session) {
          // Card 1: Daily Challenge (highest priority)
          if (isDailyChallengePending) {
            cardsList.push({
              id: "daily_challenge",
              icon: "📅",
              title: "Daily Challenge Tersedia!",
              description:
                "Soal hari ini: Penalaran Matematika\n\n⏱️ Estimasi: 10 menit\n🏆 Reward: +100 XP + badge eksklusif",
              cta: {
                label: "Mulai Sekarang",
                href: "/daily-challenge",
              },
              secondary: {
                label: "Nanti",
              },
            });
          }

          const { data: userFeatureSeen } = await supabase
            .from("user_feature_seen")
            .select("flag_id")
            .eq("user_id", session.user.id);

          const seenFlags = (userFeatureSeen || []).map((row) => row.flag_id);
          const { data: features } = await supabase
            .from("feature_flags")
            .select("*")
            .eq("active", true);

          const newFeature = (features || []).find((feature) => !seenFlags.includes(feature.id));
          if (newFeature?.cta_url) {
            cardsList.push({
              id: newFeature.id,
              icon: "✨",
              title: "Update Baru!",
              description: newFeature.description || newFeature.title,
              cta: {
                label: newFeature.cta_label || "Coba Sekarang",
                href: newFeature.cta_url,
              },
              secondary: {
                label: "Tutup",
              },
            });
            foundNewFeature = true;
          }

          // Card 3: Duel Reminder
          if (duelInviteCount > 0) {
            cardsList.push({
              id: "duel_reminder",
              icon: "⚔️",
              title: "Tantangan Menunggumu!",
              description: `Kamu memiliki ${duelInviteCount} tantangan duel yang belum dijawab.\nTantangan berakhir dalam waktu singkat!`,
              cta: {
                label: "Lihat Tantangan",
                href: "/duel",
              },
              secondary: {
                label: "Abaikan",
              },
            });
          }

          // Card 4: Streak Warning
          if (streakDaysLeft === 1 || streakDaysLeft === 0) {
            cardsList.push({
              id: "streak_warning",
              icon: "🔥",
              title: "Streak-mu Hampir Putus!",
              description: `Kamu sudah mengumpulkan streak selama beberapa hari.\nKerjakan 1 soal hari ini untuk menjaga streak-mu!`,
              cta: {
                label: "Latihan Sekarang",
                href: "/practice",
              },
              secondary: {
                label: "Tutup",
              },
            });
          }
        }
      } catch (error) {
        console.error("[WELCOME] Failed to load welcome cards:", error);
      }

      Promise.resolve().then(() => {
        if (cancelled) return;
        setCards(cardsList);
        setHasNewFeature(foundNewFeature);
        setLoading(false);
      });
    };

    void buildCards();
    return () => {
      cancelled = true;
    };
  }, [isDailyChallengePending, duelInviteCount, streakDaysLeft]);
  // Handle dismiss
  const handleDismiss = async () => {
    const supabase = createClient();
    
    // Mark feature as seen if it's a new feature
    if (hasNewFeature) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const currentCard = cards[currentIndex];
        if (currentCard.id !== "daily_challenge" && currentCard.id !== "duel_reminder" && currentCard.id !== "streak_warning") {
          await supabase.from("user_feature_seen").insert({
            user_id: session.user.id,
            flag_id: currentCard.id,
          });
        }
      }
    }

    // Save dismiss timestamp to sessionStorage (don't show again this session)
    sessionStorage.setItem("welcome_popup_dismissed", new Date().toISOString());
    
    // Save dismiss timestamp to localStorage (don't show again today)
    localStorage.setItem("welcome_popup_dismissed_date", new Date().toDateString());

    onDismiss?.();
  };

  if (loading || cards.length === 0 || !portalTarget) {
    return null;
  }

  const currentCard = cards[currentIndex];

  return createPortal((
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[500] h-[100dvh] w-screen bg-black/40 backdrop-blur-sm"
        onClick={handleDismiss}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-[501] flex h-[100dvh] w-screen items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden relative">
          {/* Close button */}
          <button
            onClick={handleDismiss}
            className="absolute top-4 right-4 z-10 p-2 hover:bg-[#F0FBF5] rounded-lg transition-colors"
          >
            <X size={20} className="text-slate-500" />
          </button>

          {/* Content */}
          <div className="p-6 pt-8">
            <AnimatePresence mode="wait">
              <WelcomeCard
                key={currentCard.id}
                icon={currentCard.icon}
                title={currentCard.title}
                description={currentCard.description}
                cta={currentCard.cta && {
                  ...currentCard.cta,
                  onClick: handleDismiss,
                }}
                secondary={currentCard.secondary && {
                  ...currentCard.secondary,
                  onClick: handleDismiss,
                }}
              />
            </AnimatePresence>
          </div>

          {/* Navigation & Indicators */}
          {cards.length > 1 && (
            <div className="px-6 pb-6 flex items-center justify-between gap-4">
              <button
                onClick={() =>
                  setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length)
                }
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  currentIndex === 0
                    ? "text-slate-200 cursor-not-allowed"
                    : "hover:bg-[#F0FBF5] text-slate-500"
                )}
                disabled={currentIndex === 0}
              >
                <ChevronLeft size={20} />
              </button>

              {/* Dots */}
              <div className="flex gap-2 justify-center flex-1">
                {cards.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={cn(
                      "h-2 rounded-full transition-all",
                      index === currentIndex
                        ? "w-6 bg-[#22C55E]"
                        : "w-2 bg-[#E2F0E8]"
                    )}
                  />
                ))}
              </div>

              <button
                onClick={() =>
                  setCurrentIndex((prev) => (prev + 1) % cards.length)
                }
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  currentIndex === cards.length - 1
                    ? "text-slate-200 cursor-not-allowed"
                    : "hover:bg-[#F0FBF5] text-slate-500"
                )}
                disabled={currentIndex === cards.length - 1}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  ), portalTarget);
}
