"use client";

import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { 
  ArrowLeft, 
  Pencil, 
  User, 
  ChevronRight, 
  Settings, 
  Flame, 
  Award, 
  Bell, 
  LogOut,
  SlidersHorizontal,
  X,
  Palette,
  CreditCard,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef, useMemo } from 'react';
import { evaluateUnlockedBadges } from '@/lib/badges';
import Image from 'next/image';
import StudentCard from '@/components/StudentCard';
import { useLanguage } from '@/lib/LanguageContext';
import { getFollowCounts, type FollowCounts } from '@/lib/social';
import FollowListModal from '@/components/FollowListModal';

interface UserProfileData {
  thinkMode: boolean;
  difficultyDefault: string;
  interests: string[];
  pushNotifications: boolean;
  emailDigest: boolean;
  showcasedRewards: string[];
  scholarLevel: string;
  badges: string[];
  streakCount: number;
  totalPoints: number;
  currentLevel: number;
  gems: number;
  inventory: { streakFreezes: number; unlockedThemes: string[] };
  cardConfig?: { themeId: string; badgeIds: string[] };
  isPublicCard: boolean;
}

const DEFAULT_PROFILE: UserProfileData = {
  thinkMode: true,
  difficultyDefault: "Advanced / Calculus II",
  interests: ["Algebra", "Calculus", "Set Theory"],
  pushNotifications: true,
  emailDigest: false,
  showcasedRewards: ["Top 5% Thinker", "7-Day Streak"],
  scholarLevel: "Novice",
  badges: ["Top 5% Thinker", "7-Day Streak", "First Derivation", "Logic Master"],
  streakCount: 0,
  totalPoints: 0,
  currentLevel: 1,
  gems: 0,
  inventory: { streakFreezes: 0, unlockedThemes: ["default"] },
  cardConfig: { themeId: "default", badgeIds: [] },
  isPublicCard: true,
};


export default function ProfilePage() {
  const { user, metadata, logout, loading: authLoading, updateProfile } = useAuth();
  const router = useRouter();
  const { lang, setLang, t } = useLanguage();
  
  const [showGallery, setShowGallery] = useState(false);
  const [followCounts, setFollowCounts] = useState<FollowCounts>({ followers: 0, following: 0 });
  const [followListModal, setFollowListModal] = useState<{ mode: "followers" | "following" } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    getFollowCounts(user.uid).then(setFollowCounts).catch(() => {});
  }, [user]);

  const profileData = useMemo(() => {
    if (!metadata) return DEFAULT_PROFILE;
    const prefs: any = metadata.preferences || {};
    return {
      thinkMode: prefs.thinkMode ?? DEFAULT_PROFILE.thinkMode,
      difficultyDefault: prefs.difficultyDefault ?? DEFAULT_PROFILE.difficultyDefault,
      interests: prefs.interests ?? DEFAULT_PROFILE.interests,
      pushNotifications: prefs.pushNotifications ?? DEFAULT_PROFILE.pushNotifications,
      emailDigest: prefs.emailDigest ?? DEFAULT_PROFILE.emailDigest,
      showcasedRewards: prefs.showcasedRewards ?? DEFAULT_PROFILE.showcasedRewards,
      scholarLevel: prefs.scholarLevel ?? DEFAULT_PROFILE.scholarLevel,
      badges: prefs.badges ?? DEFAULT_PROFILE.badges,
      streakCount: metadata.streakCount ?? 0,
      totalPoints: metadata.totalPoints ?? 0,
      currentLevel: metadata.currentLevel ?? 1,
      gems: metadata.gems ?? 0,
      inventory: metadata.inventory ?? { streakFreezes: 0, unlockedThemes: ["default"] },
      cardConfig: metadata.cardConfig ?? { themeId: "default", badgeIds: [] },
      isPublicCard: metadata.isPublicCard ?? true,
      totalQuestionsDone: metadata.totalQuestionsDone ?? 0,
      accuracy: metadata.accuracy ?? 0,
      mastery: metadata.mastery ?? 0,
      earnedSecretBadges: metadata.earnedSecretBadges ?? [],
      tryoutScores: prefs.tryoutScores ?? {},
    };
  }, [metadata]);

  if (authLoading || !user) {
    return null; // or a loading spinner
  }

  const displayName = user.displayName || user.email?.split('@')[0] || "Scholar";
  const avatarUrl = user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}&backgroundColor=1e293b`;

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const handleToggleThinkMode = async () => {
    if (!user) {
      console.error("[PROFILE] Toggle ThinkMode gagal: user null — session belum terbaca.");
      return;
    }
    const newMode = !profileData.thinkMode;
    try {
      await updateProfile({
        preferences: { ...(metadata?.preferences || {}), thinkMode: newMode },
      });
    } catch (error: any) {
      console.error("[PROFILE] Gagal simpan ThinkMode:", error.message);
      alert("Gagal menyimpan. Silakan refresh halaman dan coba lagi.");
    }
  };

  const handleTogglePrivacy = async () => {
    if (!user) {
      console.error("[PROFILE] Toggle Privacy gagal: user null — session belum terbaca.");
      return;
    }
    const newPrivacy = !profileData.isPublicCard;
    try {
      await updateProfile({ isPublicCard: newPrivacy });
    } catch (error: any) {
      console.error("[PROFILE] Gagal simpan Privacy:", error.message);
      alert("Gagal menyimpan. Silakan refresh halaman dan coba lagi.");
    }
  };

  return (
    <div className="w-full max-w-[1240px] mx-auto px-4 py-6 sm:px-6 sm:py-8 md:px-10 lg:py-14 space-y-6 sm:space-y-10 font-sans">
        <section>
          <p className="text-xs font-black tracking-[0.2em] text-[var(--brand-700)] uppercase mb-2">Scholar Profile</p>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-[var(--text-primary)] leading-tight">
            Account Hub
          </h1>
          <p className="text-[var(--text-secondary)] font-medium mt-3 max-w-md leading-relaxed">
            Manage your academic identity, track your inventory, and configure your learning preferences.
          </p>
        </section>
        {/* Profile Card */}
        <div className="bg-gradient-to-b from-[var(--brand-50)] to-white rounded-3xl sm:rounded-3xl p-5 sm:p-8 flex flex-col items-center text-center shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-[var(--surface-card)]">
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full bg-[var(--neutral-900)] overflow-hidden border-4 border-[var(--surface-card)] shadow-md relative">
              <Image 
                src={avatarUrl} 
                alt="Profile" 
                width={96}
                height={96}
                unoptimized
                className="w-full h-full object-cover opacity-80"
                referrerPolicy="no-referrer"
              />
            </div>
            <Link href="/profile/edit" className="absolute bottom-0 right-0 w-10 h-10 bg-[var(--brand-500)] text-white rounded-full flex items-center justify-center border-4 border-[var(--surface-card)] shadow-md hover:bg-[var(--brand-600)] hover:scale-110 active:scale-95 transition-all duration-300 group">
              <Pencil className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
            </Link>
          </div>
          
          <h2 className="text-3xl font-black text-[var(--text-primary)] mb-1">{displayName}</h2>
          <p className="text-[var(--text-secondary)] text-sm">{user.email}</p>
          <div className="flex items-center gap-1 mt-1 mb-4 text-sm font-medium text-[var(--text-secondary)]">
            <button
              onClick={() => setFollowListModal({ mode: "followers" })}
              className="hover:text-[var(--brand-700)] transition-colors px-2 py-1 rounded-xl hover:bg-[var(--brand-100)]"
            >
              <span className="text-[var(--text-primary)] font-bold">{followCounts.followers.toLocaleString()}</span>
              {" Followers"}
            </button>
            <span className="text-[var(--neutral-400)]">·</span>
            <button
              onClick={() => setFollowListModal({ mode: "following" })}
              className="hover:text-[var(--brand-700)] transition-colors px-2 py-1 rounded-xl hover:bg-[var(--brand-100)]"
            >
              <span className="text-[var(--text-primary)] font-bold">{followCounts.following.toLocaleString()}</span>
              {" Following"}
            </button>
          </div>
          
          <div className="flex flex-col gap-2 w-full max-w-[240px]">
            <div className="bg-[var(--brand-900)] text-white p-3 rounded-2xl flex items-center justify-between shadow-lg">
              <div className="flex flex-col items-start">
                <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Level {profileData.currentLevel}</span>
                <span className="text-lg font-black tracking-tighter">{profileData.totalPoints.toLocaleString()} PTS</span>
              </div>
              <Award className="w-6 h-6 text-yellow-400" />
            </div>
            <button
              onClick={() => window.dispatchEvent(new Event("open-store"))}
              className="w-full bg-[var(--reward-50)] border border-[var(--reward-50)] text-[var(--text-primary)] p-3 rounded-2xl flex items-center justify-between shadow-sm hover:bg-amber-100 transition-colors active:scale-95 text-left"
            >
              <div className="flex flex-col items-start">
                <span className="text-[10px] font-black uppercase tracking-widest opacity-70 text-[var(--reward-700)]">Gems Balance</span>
                <span className="text-lg font-black tracking-tighter text-[var(--reward-700)]">{profileData.gems.toLocaleString()}</span>
              </div>
              <span className="text-2xl">💎</span>
            </button>
          </div>
        </div>

        {/* Scholar Card Identity */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[var(--text-primary)] font-black text-xl tracking-tight">Scholar Identity</h3>
            <Link 
              href="/profile/card" 
              className="text-xs font-bold text-[var(--brand-700)] bg-[var(--brand-100)] px-3 py-1.5 rounded-full hover:bg-[var(--brand-200)] transition-colors flex items-center gap-1"
            >
              <Palette className="w-3 h-3" /> Customize Card
            </Link>
          </div>
          
          <div className="flex items-center justify-between bg-[var(--surface-subtle)] p-4 rounded-2xl border border-[var(--border)]">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${profileData.isPublicCard ? 'bg-[var(--brand-100)] text-[var(--brand-700)]' : 'bg-[var(--neutral-200)] text-[var(--text-secondary)]'}`}>
                {profileData.isPublicCard ? <Bell className="w-5 h-5" /> : <X className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-sm font-black text-[var(--text-primary)]">Public Visibility</p>
                <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">Allow others to see your card</p>
              </div>
            </div>
            <button
              onClick={handleTogglePrivacy}
              aria-label={profileData.isPublicCard ? "Sembunyikan profil dari publik" : "Tampilkan profil ke publik"}
              className="p-2 -m-2 rounded-xl touch-tap"
            >
              <div className={`w-14 h-7 rounded-full relative transition-colors duration-300 ${profileData.isPublicCard ? 'bg-[var(--brand-500)]' : 'bg-[var(--neutral-400)]'}`}>
                <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-300 ${profileData.isPublicCard ? 'left-8' : 'left-1'}`} />
              </div>
            </button>
          </div>

          <div className="flex justify-center">
            <StudentCard 
              user={user} 
              userProfile={profileData} 
              themeId={profileData.cardConfig?.themeId}
              selectedBadges={profileData.cardConfig?.badgeIds}
            />
          </div>
        </section>

        {/* Shop / Inventory Section */}
        <Card className="p-5 sm:p-6 border-none shadow-card bg-gradient-to-br from-[var(--brand-50)] to-white overflow-hidden relative rounded-3xl">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-[var(--brand-100)] rounded-full blur-2xl opacity-50 pointer-events-none" />
          <h3 className="text-[var(--text-primary)] font-black flex items-center gap-2 mb-5 text-base tracking-tight relative z-10">
            <span className="text-lg">🏪</span> Store &amp; Inventory
          </h3>
          <div className="grid grid-cols-1 gap-4 relative z-10">
            <div className="bg-white rounded-2xl p-4 flex items-center justify-between shadow-sm border border-[var(--border)]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[var(--brand-50)] rounded-xl flex items-center justify-center text-2xl">
                  🧊
                </div>
                <div>
                  <h4 className="font-bold text-[var(--text-primary)] text-sm">Streak Freeze</h4>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">Saves your streak if you miss a day.</p>
                  <p className="text-[10px] font-bold text-[var(--brand-700)] uppercase tracking-wider mt-1.5 flex items-center gap-1">
                    Owned: {profileData.inventory.streakFreezes}
                  </p>
                </div>
              </div>
              <button 
                onClick={async () => {
                  if (profileData.gems >= 100) {
                    const newGems = profileData.gems - 100;
                    const newInventory = { ...profileData.inventory, streakFreezes: profileData.inventory.streakFreezes + 1 };
                    try {
                      await updateProfile({ gems: newGems, inventory: newInventory });
                    } catch (e) {
                      console.error(e);
                    }
                  } else {
                    alert("Not enough gems!");
                  }
                }}
                className={`px-4 py-2 rounded-xl font-bold text-sm shadow-sm transition-all active:scale-95 ${profileData.gems >= 100 ? 'bg-[var(--action-primary)] hover:bg-[var(--action-primary-hover)] text-white' : 'bg-[var(--neutral-100)] text-[var(--neutral-600)] cursor-not-allowed'}`}
              >
                100 💎
              </button>
            </div>
          </div>
        </Card>

        {/* Account Section */}
        <Card className="p-6 rounded-3xl border-none shadow-card">
          <h3 className="text-[var(--text-primary)] font-black flex items-center gap-2 mb-5 text-base tracking-tight">
            <User className="w-5 h-5" /> Account
          </h3>
          <div className="space-y-2">
            <Link href="/profile/edit" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-[var(--brand-50)] active:scale-[0.98] transition-all duration-300">
              <div>
                <p className="text-[10px] font-bold text-[var(--text-primary)] uppercase tracking-widest mb-1">Email</p>
                <p className="text-[var(--text-primary)] font-medium group-hover:text-[var(--text-primary)] transition-colors">{user.email}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-transparent group-hover:bg-white flex items-center justify-center transition-all duration-300 group-hover:shadow-sm">
                <ChevronRight className="w-5 h-5 text-[var(--neutral-400)] group-hover:text-[var(--brand-700)] group-hover:translate-x-0.5 transition-all duration-300" />
              </div>
            </Link>
            <Link href="/profile/edit" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-[var(--brand-50)] active:scale-[0.98] transition-all duration-300">
              <div>
                <p className="text-[10px] font-bold text-[var(--text-primary)] uppercase tracking-widest mb-1">Password</p>
                <p className="text-[var(--text-primary)] font-black tracking-widest mt-1 group-hover:text-[var(--text-primary)] transition-colors">••••••••••••</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-transparent group-hover:bg-white flex items-center justify-center transition-all duration-300 group-hover:shadow-sm">
                <ChevronRight className="w-5 h-5 text-[var(--neutral-400)] group-hover:text-[var(--brand-700)] group-hover:translate-x-0.5 transition-all duration-300" />
              </div>
            </Link>
            <Link href="/subscription" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-[var(--brand-50)] active:scale-[0.98] transition-all duration-300">
              <div>
                <p className="text-[10px] font-bold text-[var(--text-primary)] uppercase tracking-widest mb-1">Subscription</p>
                <p className="text-[var(--brand-700)] font-bold group-hover:text-[var(--text-primary)] transition-colors">Lihat paket Free, Basic &amp; Plus</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-transparent group-hover:bg-white flex items-center justify-center transition-all duration-300 group-hover:shadow-sm">
                <ChevronRight className="w-5 h-5 text-[var(--neutral-400)] group-hover:text-[var(--brand-700)] group-hover:translate-x-0.5 transition-all duration-300" />
              </div>
            </Link>
            <Link href="/payments" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-[var(--brand-50)] active:scale-[0.98] transition-all duration-300">
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-[var(--neutral-600)] group-hover:text-[var(--brand-700)] transition-colors" />
                <div>
                  <p className="text-[10px] font-bold text-[var(--text-primary)] uppercase tracking-widest mb-1">Payments</p>
                  <p className="text-[var(--text-secondary)] text-sm group-hover:text-[var(--text-primary)] transition-colors">Metode pembayaran &amp; riwayat transaksi</p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-transparent group-hover:bg-white flex items-center justify-center transition-all duration-300 group-hover:shadow-sm">
                <ChevronRight className="w-5 h-5 text-[var(--neutral-400)] group-hover:text-[var(--brand-700)] group-hover:translate-x-0.5 transition-all duration-300" />
              </div>
            </Link>
          </div>
        </Card>

        {/* Learning Preferences Section */}
        <Card className="p-6 rounded-3xl border-none shadow-card">
          <h3 className="text-[var(--text-primary)] font-black flex items-center gap-2 mb-5 text-base tracking-tight">
            <Settings className="w-5 h-5" /> {t('profile.learningPreferences')}
          </h3>
          <div className="space-y-2">
            {/* Language Toggle */}
            <div className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-[var(--brand-50)] active:scale-[0.98] transition-all duration-300">
              <div className="flex-1">
                <p className="font-bold text-[var(--text-primary)] group-hover:text-[var(--text-primary)] transition-colors">{t('profile.language')}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{lang === 'id' ? 'Bahasa Indonesia' : 'English'}</p>
              </div>
              <div className="flex items-center gap-1 bg-[var(--neutral-100)] p-1 rounded-xl">
                <button 
                  onClick={() => setLang('id')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${lang === 'id' ? 'bg-white text-[var(--brand-700)] shadow-sm' : 'text-[var(--neutral-600)] hover:text-[var(--text-secondary)]'}`}
                >
                  ID
                </button>
                <button 
                  onClick={() => setLang('en')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${lang === 'en' ? 'bg-white text-[var(--brand-700)] shadow-sm' : 'text-[var(--neutral-600)] hover:text-[var(--text-secondary)]'}`}
                >
                  EN
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-[var(--brand-50)] active:scale-[0.98] transition-all duration-300">
              <div onClick={handleToggleThinkMode} className="flex-1">
                <p className="font-bold text-[var(--text-primary)] group-hover:text-[var(--text-primary)] transition-colors">{t('profile.thinkMode')}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{t('profile.thinkModeDesc')}</p>
              </div>
              {/* Toggle Switch */}
              <button
                onClick={handleToggleThinkMode}
                aria-label={profileData.thinkMode ? "Nonaktifkan Think Mode" : "Aktifkan Think Mode"}
                className="p-2 -m-2 rounded-xl touch-tap"
              >
                <div className={`w-14 h-7 rounded-full relative group-hover:shadow-md transition-all duration-300 ${profileData.thinkMode ? "bg-[var(--brand-500)] group-hover:bg-[var(--brand-600)]" : "bg-[var(--neutral-400)] group-hover:bg-[var(--neutral-600)]"}`}>
                  <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-300 ${profileData.thinkMode ? "left-8" : "left-1"}`} />
                </div>
              </button>
            </div>
            <Link href="/profile/edit" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-[var(--brand-50)] active:scale-[0.98] transition-all duration-300">
              <div>
                <p className="font-bold text-[var(--text-primary)] group-hover:text-[var(--text-primary)] transition-colors">{t('profile.difficultyDefault')}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{profileData.difficultyDefault}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-transparent group-hover:bg-white flex items-center justify-center transition-all duration-300 group-hover:shadow-sm">
                <SlidersHorizontal className="w-5 h-5 text-[var(--neutral-400)] group-hover:text-[var(--brand-700)] group-hover:rotate-12 transition-all duration-300" />
              </div>
            </Link>
          </div>
        </Card>

        {/* Rewards Section */}
        <Card className="p-6 rounded-3xl border-none shadow-card">
          <h3 className="text-[var(--text-primary)] font-black flex items-center gap-2 mb-5 text-base tracking-tight">
            <Award className="w-5 h-5" /> Rewards
          </h3>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-[var(--surface-subtle)] rounded-2xl p-4 flex flex-col items-center justify-center text-center">
              <Flame className={`w-6 h-6 ${profileData.streakCount > 0 ? 'text-[var(--reward-700)] fill-[var(--reward-700)]' : 'text-[var(--neutral-400)]'} mb-2`} />
              <span className="text-2xl font-black text-[var(--text-primary)]">{profileData.streakCount}</span>
              <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mt-1">Day Streak</span>
            </div>
            <div className="bg-[var(--surface-subtle)] rounded-2xl p-4 flex flex-col items-center justify-center text-center">
              <Award className="w-6 h-6 text-[var(--brand-700)] fill-[var(--brand-500)] mb-2" />
              <span className="text-2xl font-black text-[var(--text-primary)]">{evaluateUnlockedBadges(profileData).length}</span>
              <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mt-1">Badges</span>
            </div>
          </div>
          <Link 
            href="/badges"
            className="w-full block text-center text-sm font-bold text-[var(--brand-700)] bg-[var(--brand-50)] hover:bg-[var(--brand-100)]/80 py-3.5 rounded-xl active:scale-[0.98] hover:shadow-sm transition-all duration-300"
          >
            View Badge Almanac
          </Link>
        </Card>

        {/* Notifications Section */}
        <Card className="p-6 rounded-3xl border-none shadow-card">
          <h3 className="text-[var(--text-primary)] font-black flex items-center gap-2 mb-5 text-base tracking-tight">
            <Bell className="w-5 h-5 fill-[var(--brand-500)]" /> Notifications
          </h3>
          <div className="space-y-6 mb-6">
            {profileData.pushNotifications ? (
              <div className="flex gap-3 relative">
                <div className="w-2 h-2 bg-[var(--brand-500)] rounded-full mt-1.5 shrink-0"></div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-[var(--text-primary)] text-sm">Push Notifications</p>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">Enabled for daily practice reminders.</p>
                </div>
              </div>
            ) : (
              <div className="flex gap-3 relative opacity-50">
                <div className="w-2 h-2 bg-[var(--neutral-400)] rounded-full mt-1.5 shrink-0"></div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-[var(--text-primary)] text-sm">Push Notifications</p>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">Disabled.</p>
                </div>
              </div>
            )}
            {profileData.emailDigest ? (
              <div className="flex gap-3 relative">
                <div className="w-2 h-2 bg-[var(--brand-500)] rounded-full mt-1.5 shrink-0"></div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-[var(--text-primary)] text-sm">Email Digest</p>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">Enabled for weekly progress reports.</p>
                </div>
              </div>
            ) : (
              <div className="flex gap-3 relative opacity-50">
                <div className="w-2 h-2 bg-[var(--neutral-400)] rounded-full mt-1.5 shrink-0"></div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-[var(--text-primary)] text-sm">Email Digest</p>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">Disabled.</p>
                </div>
              </div>
            )}
          </div>
          <Link href="/profile/edit" className="w-full block text-center text-sm font-bold text-[var(--text-primary)] bg-[var(--surface-subtle)] hover:bg-[var(--brand-100)] hover:text-[var(--brand-700)] py-3.5 rounded-xl active:scale-[0.98] hover:shadow-sm transition-all duration-300">
            Manage Alerts
          </Link>
        </Card>

        {/* Logout Button */}
        <button onClick={handleLogout} className="w-full bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 rounded-2xl py-4 font-bold flex items-center justify-center gap-2 active:scale-[0.98] hover:shadow-sm hover:-translate-y-0.5 transition-all duration-300 mt-8 group">
          <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-300" />
          Logout from Nalara
        </button>

        {/* Version Footer */}
        <p className="text-center text-[10px] text-[var(--neutral-600)] font-bold tracking-[0.2em] mt-8 uppercase">
          Nalara Axiom V2.4.0
        </p>

        {followListModal && user && (
          <FollowListModal
            isOpen={true}
            onClose={() => setFollowListModal(null)}
            profileId={user.uid}
            mode={followListModal.mode}
            initialCount={
              followListModal.mode === "followers"
                ? followCounts.followers
                : followCounts.following
            }
          />
        )}
    </div>
  );
}
