"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Lock, Share2, Flame, Trophy, Target, Zap } from "lucide-react";
import Image from "next/image";
import FollowButton from "./FollowButton";
import StudentCard from "./StudentCard";
import { useAuth } from "./AuthProvider";
import { getFollowStatus, getFollowCounts, type FollowCounts } from "@/lib/social";
import { createClient } from "@/lib/supabase/client";
import { BADGE_REGISTRY } from "@/lib/badges";

interface StudentCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUser: any;
  targetProfile: any;
  targetUserId?: string;
}

// SVG line chart — 7-day weekly progress
function WeeklyChart({ myData, theirData, myLabel, theirLabel }: {
  myData: number[];
  theirData: number[];
  myLabel: string;
  theirLabel: string;
}) {
  const dayLabels = ["T", "W", "T", "F", "S", "S", "M"];
  const allVals = [...myData, ...theirData];
  const maxVal = Math.max(...allVals, 1);
  const W = 300; const H = 90;
  const PX = 4; const PY = 10;
  const plotW = W - PX * 2; const plotH = H - PY * 2;
  const x = (i: number) => PX + (i / 6) * plotW;
  const y = (v: number) => PY + plotH - (v / maxVal) * plotH;
  const path = (d: number[]) =>
    d.map((v, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");

  const theirTotal = theirData.reduce((a, b) => a + b, 0);
  const myTotal = myData.reduce((a, b) => a + b, 0);

  return (
    <div>
      {/* Legend */}
      <div className="flex justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-blue-500 rounded" />
          <span className="text-xs font-bold text-slate-700 truncate max-w-[80px]">{theirLabel}</span>
          <span className="text-xs font-black text-blue-500">{theirTotal.toLocaleString()} XP</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-[#22C55E] rounded" />
          <span className="text-xs font-bold text-slate-700">You</span>
          <span className="text-xs font-black text-[#22C55E]">{myTotal.toLocaleString()} XP</span>
        </div>
      </div>

      <svg width="100%" viewBox={`0 0 ${W} ${H}`} className="overflow-visible">
        {[0, 0.5, 1].map((t, i) => (
          <line key={i} x1={PX} x2={W - PX}
            y1={PY + plotH * (1 - t)} y2={PY + plotH * (1 - t)}
            stroke="#f1f5f9" strokeWidth="1" />
        ))}
        <path d={path(theirData)} fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {theirData.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill="#3b82f6" />)}
        <path d={path(myData)} fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {myData.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill="#22C55E" />)}
      </svg>

      <div className="flex justify-between mt-1.5">
        {dayLabels.map((d, i) => (
          <span key={i} className="text-[10px] text-slate-400 font-bold">{d}</span>
        ))}
      </div>
    </div>
  );
}

const TIER_COLORS: Record<string, string> = {
  Bronze:   "bg-amber-100 text-amber-700 border-amber-200",
  Silver:   "bg-slate-100 text-slate-600 border-slate-200",
  Gold:     "bg-yellow-100 text-yellow-700 border-yellow-200",
  Platinum: "bg-cyan-100 text-cyan-700 border-cyan-200",
  Cosmic:   "bg-purple-100 text-purple-700 border-purple-200",
};

export default function StudentCardModal({
  isOpen,
  onClose,
  targetUser,
  targetProfile,
  targetUserId,
}: StudentCardModalProps) {
  const { user, metadata } = useAuth();

  const profileId = targetUserId || targetUser?.uid || targetProfile?.id;
  const isPublic = targetProfile?.isPublicCard !== false && targetProfile?.is_public_card !== false;
  const isOwnProfile = user?.uid === profileId;

  const [isFollowing, setIsFollowing] = useState(false);
  const [counts, setCounts] = useState<FollowCounts>({ followers: 0, following: 0 });
  const [fullProfile, setFullProfile] = useState<any>(null);

  const fetchFull = useCallback(async (id: string) => {
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("profiles")
        .select("id, display_name, photo_url, current_level, domain_proficiency, preferences, created_at, total_points, accuracy, total_questions_done, streak_count, earned_secret_badges, card_config")
        .eq("id", id)
        .maybeSingle();
      if (data) setFullProfile(data);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    if (!isOpen || !profileId) return;
    getFollowCounts(profileId).then(setCounts).catch(() => {});
    if (user && !isOwnProfile) getFollowStatus(profileId).then(setIsFollowing).catch(() => {});
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchFull(profileId); // setState inside async callback inside fetchFull
  }, [isOpen, profileId, isOwnProfile, user, fetchFull]);

  // ── Derived ────────────────────────────────────────────────────────────
  const profile = fullProfile || targetProfile;
  const displayName = targetUser?.displayName || targetUser?.name || profile?.display_name || profile?.name || "Scholar";
  const avatarUrl = targetUser?.photoURL || targetProfile?.avatarUrl || profile?.photo_url;
  const domainProficiency: Record<string, number> = profile?.domain_proficiency || targetProfile?.domainProficiency || {};
  const coursesCount = Object.values(domainProficiency).filter((v) => (v as number) > 0).length;
  const streak = profile?.streak_count ?? targetProfile?.streak ?? 0;
  const totalPoints = profile?.total_points ?? targetProfile?.points ?? 0;
  const accuracy = profile?.accuracy ?? 0;
  const totalQuestions = profile?.total_questions_done ?? 0;
  const currentLevel = profile?.current_level ?? targetProfile?.currentLevel ?? 1;

  const joinedDate = (() => {
    const raw = profile?.created_at;
    if (!raw) return null;
    return new Date(raw).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  })();

  // Badges: card_config.badgeIds + secret badges
  const cardBadgeIds: string[] = profile?.card_config?.badgeIds ?? targetProfile?.cardConfig?.badgeIds ?? [];
  const secretBadgeIds: string[] = profile?.earned_secret_badges ?? [];
  const allBadgeIds = [...new Set([...cardBadgeIds, ...secretBadgeIds])];
  const displayBadges = allBadgeIds
    .map(id => BADGE_REGISTRY.find(b => b.id === id))
    .filter(Boolean)
    .slice(0, 5);

  // Weekly XP from dailyStats
  const buildWeeklyXP = (prefs: any): number[] => {
    const keys: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      const wib = new Date(d.getTime() + 7 * 3600 * 1000);
      wib.setUTCDate(wib.getUTCDate() - i);
      keys.push(wib.toISOString().split("T")[0]);
    }
    const stats = prefs?.dailyStats || {};
    return keys.map(k => {
      const s = stats[k];
      return s ? (s.correct || 0) * 10 + (s.total || 0) * 2 : 0;
    });
  };

  const theirXP = buildWeeklyXP(fullProfile?.preferences ?? targetProfile?.preferences);
  const myXP = buildWeeklyXP(metadata?.preferences);

  const handleShare = () => {
    const url = `${window.location.origin}/profile/${profileId}`;
    if (navigator.share) navigator.share({ title: `${displayName}'s Scholar Profile`, url });
    else navigator.clipboard.writeText(url);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 16 }}
            transition={{ type: "spring", stiffness: 340, damping: 30 }}
            className="relative w-full max-w-md bg-white rounded-[2rem] shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto"
          >
            {/* Close */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 w-8 h-8 bg-black/10 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/20 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {isPublic ? (
              <>
                {/* ── Hero: avatar + name ── */}
                <div className="relative bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-50 pt-12 pb-6 px-6 text-center">
                  {/* Decorative */}
                  <div className="absolute top-4 left-6 w-14 h-5 bg-white/50 rounded-full blur-sm pointer-events-none" />
                  <div className="absolute top-8 right-8 w-10 h-4 bg-white/40 rounded-full blur-sm pointer-events-none" />
                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white/30 to-transparent pointer-events-none" />

                  <div className="relative inline-block mb-3">
                    <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-white shadow-xl mx-auto">
                      {avatarUrl ? (
                        <Image src={avatarUrl} alt={displayName} width={80} height={80} unoptimized className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#22C55E] to-[#16A34A] text-white font-black text-3xl">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-[#22C55E] text-white text-[9px] font-black px-2.5 py-0.5 rounded-full whitespace-nowrap shadow-sm">
                      Level {currentLevel}
                    </div>
                  </div>

                  <h3 className="text-xl font-black text-slate-900 tracking-tight">{displayName}</h3>
                  <p className="text-slate-500 text-xs font-bold mt-0.5">
                    NAL-{(profileId || "").substring(0, 8).toUpperCase()}
                    {joinedDate && <span className="font-medium text-slate-400 ml-2">· Joined {joinedDate}</span>}
                  </p>
                </div>

                {/* ── 3-stat row ── */}
                <div className="grid grid-cols-3 border-b border-slate-100">
                  {[
                    { label: "Courses", value: coursesCount },
                    { label: "Following", value: counts.following },
                    { label: "Followers", value: counts.followers },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex flex-col items-center py-4 gap-0.5 border-r border-slate-100 last:border-r-0">
                      <span className="text-lg font-black text-slate-900">{value.toLocaleString()}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
                    </div>
                  ))}
                </div>

                {/* ── Mini stats ── */}
                <div className="px-5 py-4 grid grid-cols-3 gap-3 border-b border-slate-100">
                  {[
                    { icon: Flame, label: "Streak", value: `${streak}d`, iconColor: "text-orange-500", bg: "bg-orange-50" },
                    { icon: Trophy, label: "Points", value: totalPoints >= 1000 ? `${(totalPoints / 1000).toFixed(1)}k` : String(totalPoints), iconColor: "text-amber-500", bg: "bg-amber-50" },
                    { icon: Target, label: "Accuracy", value: `${Math.round(accuracy)}%`, iconColor: "text-blue-500", bg: "bg-blue-50" },
                  ].map(({ icon: Icon, label, value, iconColor, bg }) => (
                    <div key={label} className={`${bg} rounded-xl p-3 flex flex-col items-center gap-1`}>
                      <Icon className={`w-4 h-4 ${iconColor}`} />
                      <span className="text-base font-black text-slate-900 leading-none">{value}</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">{label}</span>
                    </div>
                  ))}
                </div>

                {/* ── Scholar Card ── */}
                <div className="px-5 py-4 border-b border-slate-100">
                  <StudentCard
                    user={{ uid: profileId, displayName: displayName, photoURL: avatarUrl }}
                    userProfile={{ currentLevel, ...profile }}
                    themeId={profile?.card_config?.themeId ?? targetProfile?.cardConfig?.themeId}
                    selectedBadges={cardBadgeIds}
                    noAspect
                  />
                </div>

                {/* ── Badges ── */}
                {displayBadges.length > 0 && (
                  <div className="px-5 py-4 border-b border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Badges</p>
                    <div className="flex gap-2 flex-wrap">
                      {displayBadges.map((badge) => badge && (
                        <div
                          key={badge.id}
                          title={`${badge.title} — ${badge.description}`}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-xs font-bold ${TIER_COLORS[badge.tier] || "bg-slate-100 text-slate-600 border-slate-200"}`}
                        >
                          <span className="text-sm leading-none">{badge.icon}</span>
                          <span className="truncate max-w-[80px]">{badge.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── Action buttons ── */}
                {!isOwnProfile && user && profileId && (
                  <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
                    <div className="flex-1">
                      <FollowButton
                        targetId={profileId}
                        initialIsFollowing={isFollowing}
                        fullWidth
                        onFollowChange={(following) => {
                          setIsFollowing(following);
                          setCounts(prev => ({
                            ...prev,
                            followers: following ? prev.followers + 1 : prev.followers - 1,
                          }));
                        }}
                      />
                    </div>
                    <button
                      onClick={handleShare}
                      className="w-10 h-10 border border-slate-200 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors shrink-0"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {isOwnProfile && (
                  <div className="px-5 py-3 border-b border-slate-100 text-center">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.15em]">This is your scholar identity</p>
                  </div>
                )}

                {/* ── Weekly Progress ── */}
                <div className="px-5 py-5 pb-6">
                  <p className="text-sm font-black text-slate-900 mb-4">Weekly Progress</p>
                  <WeeklyChart
                    theirData={theirXP}
                    myData={isOwnProfile ? theirXP : myXP}
                    theirLabel={displayName.split(" ")[0]}
                    myLabel="You"
                  />
                </div>
              </>
            ) : (
              /* ── Private profile ── */
              <div className="py-16 px-8 flex flex-col items-center gap-4">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                  <Lock className="w-8 h-8" />
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-black text-slate-900">Identity Encrypted</h3>
                  <p className="text-slate-500 text-sm max-w-[240px] mx-auto mt-2">
                    This scholar has chosen to keep their profile private.
                  </p>
                </div>
                {user && !isOwnProfile && profileId && (
                  <FollowButton
                    targetId={profileId}
                    initialIsFollowing={isFollowing}
                    onFollowChange={(following) => {
                      setIsFollowing(following);
                      setCounts(prev => ({
                        ...prev,
                        followers: following ? prev.followers + 1 : prev.followers - 1,
                      }));
                    }}
                  />
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
