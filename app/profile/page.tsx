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
  X
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-utils';
import Image from 'next/image';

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
  currentLevel: 1
};

export default function ProfilePage() {
  const { user, logout, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [profileData, setProfileData] = useState<UserProfileData>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [showGallery, setShowGallery] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    async function loadProfile() {
      if (!user) return;
      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfileData({
            thinkMode: data.thinkMode ?? DEFAULT_PROFILE.thinkMode,
            difficultyDefault: data.difficultyDefault ?? DEFAULT_PROFILE.difficultyDefault,
            interests: data.interests ?? DEFAULT_PROFILE.interests,
            pushNotifications: data.pushNotifications ?? DEFAULT_PROFILE.pushNotifications,
            emailDigest: data.emailDigest ?? DEFAULT_PROFILE.emailDigest,
            showcasedRewards: data.showcasedRewards ?? DEFAULT_PROFILE.showcasedRewards,
            scholarLevel: data.scholarLevel ?? DEFAULT_PROFILE.scholarLevel,
            badges: data.badges ?? DEFAULT_PROFILE.badges,
            streakCount: data.streakCount ?? 0,
            totalPoints: data.totalPoints ?? 0,
            currentLevel: data.currentLevel ?? 1,
          });
        }
      } catch (error) {
        console.error("Error loading profile:", error);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [user]);

  if (authLoading || !user || loading) {
    return null; // or a loading spinner
  }

  const displayName = user.displayName || user.email?.split('@')[0] || "Scholar";
  const avatarUrl = user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}&backgroundColor=1e293b`;

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const handleToggleThinkMode = async () => {
    if (!user) return;
    const newMode = !profileData.thinkMode;
    setProfileData(prev => ({ ...prev, thinkMode: newMode }));
    try {
      await setDoc(doc(db, "users", user.uid), { thinkMode: newMode }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8ff] pb-12 font-sans">
      {/* Header */}
      <header className="sticky top-0 bg-[#faf8ff]/90 backdrop-blur-md z-50 px-6 py-4 flex items-center justify-between">
        <Link href="/dashboard" className="p-2 -ml-2 text-indigo-600 hover:bg-indigo-50 rounded-full active:scale-90 transition-all duration-300 group">
          <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform duration-300" />
        </Link>
        <h1 className="text-xl font-bold text-slate-900">Profile</h1>
        <div className="w-10"></div> {/* Spacer for centering */}
      </header>

      <main className="px-6 max-w-md mx-auto space-y-6 mt-2">
        {/* Profile Card */}
        <div className="bg-gradient-to-b from-indigo-100/60 to-white rounded-[2.5rem] p-8 flex flex-col items-center text-center shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-white">
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full bg-slate-900 overflow-hidden border-4 border-white shadow-md relative">
              <Image 
                src={avatarUrl} 
                alt="Profile" 
                fill
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-80"
              />
            </div>
            <Link href="/profile/edit" className="absolute bottom-0 right-0 w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center border-4 border-white shadow-md hover:bg-indigo-700 hover:scale-110 active:scale-95 transition-all duration-300 group">
              <Pencil className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
            </Link>
          </div>
          
          <h2 className="text-3xl font-black text-slate-900 mb-1">{displayName}</h2>
          <p className="text-slate-600 text-sm mb-4">{user.email}</p>
          
          <div className="flex flex-col gap-2 w-full max-w-[240px]">
            <div className="bg-indigo-600 text-white p-3 rounded-2xl flex items-center justify-between shadow-lg">
              <div className="flex flex-col items-start">
                <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Level {profileData.currentLevel}</span>
                <span className="text-lg font-black tracking-tighter">{profileData.totalPoints.toLocaleString()} PTS</span>
              </div>
              <Award className="w-6 h-6 text-yellow-400" />
            </div>
          </div>
        </div>

        {/* Account Section */}
        <Card className="p-6 rounded-[2rem] border-none shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
          <h3 className="text-indigo-700 font-bold flex items-center gap-2 mb-6 text-lg">
            <User className="w-5 h-5" /> Account
          </h3>
          <div className="space-y-2">
            <Link href="/profile/edit" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-indigo-50/50 active:scale-[0.98] transition-all duration-300">
              <div>
                <p className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-1">Email</p>
                <p className="text-slate-700 font-medium group-hover:text-indigo-900 transition-colors">{user.email}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-transparent group-hover:bg-white flex items-center justify-center transition-all duration-300 group-hover:shadow-sm">
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all duration-300" />
              </div>
            </Link>
            <Link href="/profile/edit" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-indigo-50/50 active:scale-[0.98] transition-all duration-300">
              <div>
                <p className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-1">Password</p>
                <p className="text-slate-700 font-black tracking-widest mt-1 group-hover:text-indigo-900 transition-colors">••••••••••••</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-transparent group-hover:bg-white flex items-center justify-center transition-all duration-300 group-hover:shadow-sm">
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all duration-300" />
              </div>
            </Link>
            <Link href="/profile/edit" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-indigo-50/50 active:scale-[0.98] transition-all duration-300">
              <div>
                <p className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-1">Subscription</p>
                <p className="text-indigo-700 font-bold group-hover:text-indigo-900 transition-colors">Nalara Pro Scholar</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-transparent group-hover:bg-white flex items-center justify-center transition-all duration-300 group-hover:shadow-sm">
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all duration-300" />
              </div>
            </Link>
          </div>
        </Card>

        {/* Learning Preferences Section */}
        <Card className="p-6 rounded-[2rem] border-none shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
          <h3 className="text-indigo-700 font-bold flex items-center gap-2 mb-6 text-lg">
            <Settings className="w-5 h-5" /> Learning Preferences
          </h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-indigo-50/50 active:scale-[0.98] transition-all duration-300">
              <div onClick={handleToggleThinkMode} className="flex-1">
                <p className="font-bold text-slate-900 group-hover:text-indigo-900 transition-colors">Think Mode</p>
                <p className="text-xs text-slate-500 mt-0.5">Prioritizes proof-based logic</p>
              </div>
              {/* Toggle Switch */}
              <div 
                onClick={handleToggleThinkMode}
                className={`w-12 h-6 rounded-full relative cursor-pointer group-hover:shadow-md transition-all duration-300 ${profileData.thinkMode ? "bg-indigo-600 group-hover:bg-indigo-500" : "bg-slate-300 group-hover:bg-slate-400"}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${profileData.thinkMode ? "translate-x-7" : "translate-x-1"}`}></div>
              </div>
            </div>
            <Link href="/profile/edit" className="flex items-center justify-between group cursor-pointer p-4 -mx-4 rounded-2xl hover:bg-indigo-50/50 active:scale-[0.98] transition-all duration-300">
              <div>
                <p className="font-bold text-slate-900 group-hover:text-indigo-900 transition-colors">Difficulty Default</p>
                <p className="text-xs text-slate-500 mt-0.5">{profileData.difficultyDefault}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-transparent group-hover:bg-white flex items-center justify-center transition-all duration-300 group-hover:shadow-sm">
                <SlidersHorizontal className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 group-hover:rotate-12 transition-all duration-300" />
              </div>
            </Link>
          </div>
        </Card>

        {/* Rewards Section */}
        <Card className="p-6 rounded-[2rem] border-none shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
          <h3 className="text-indigo-700 font-bold flex items-center gap-2 mb-6 text-lg">
            <Award className="w-5 h-5" /> Rewards
          </h3>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-50 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
              <Flame className={`w-6 h-6 ${profileData.streakCount > 0 ? 'text-orange-700 fill-orange-700' : 'text-slate-300'} mb-2`} />
              <span className="text-2xl font-black text-slate-900">{profileData.streakCount}</span>
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Day Streak</span>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
              <Award className="w-6 h-6 text-indigo-700 fill-indigo-700 mb-2" />
              <span className="text-2xl font-black text-slate-900">{profileData.badges.length}</span>
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Badges</span>
            </div>
          </div>
          <button 
            onClick={() => setShowGallery(true)}
            className="w-full block text-center text-sm font-bold text-indigo-700 bg-indigo-50/50 hover:bg-indigo-100/80 py-3.5 rounded-xl active:scale-[0.98] hover:shadow-sm transition-all duration-300"
          >
            View Achievement Gallery
          </button>
        </Card>

        {/* Notifications Section */}
        <Card className="p-6 rounded-[2rem] border-none shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
          <h3 className="text-indigo-700 font-bold flex items-center gap-2 mb-6 text-lg">
            <Bell className="w-5 h-5 fill-indigo-700" /> Notifications
          </h3>
          <div className="space-y-6 mb-6">
            {profileData.pushNotifications ? (
              <div className="flex gap-3 relative">
                <div className="w-2 h-2 bg-indigo-600 rounded-full mt-1.5 shrink-0"></div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-slate-900 text-sm">Push Notifications</p>
                  </div>
                  <p className="text-xs text-slate-500">Enabled for daily practice reminders.</p>
                </div>
              </div>
            ) : (
              <div className="flex gap-3 relative opacity-50">
                <div className="w-2 h-2 bg-slate-300 rounded-full mt-1.5 shrink-0"></div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-slate-900 text-sm">Push Notifications</p>
                  </div>
                  <p className="text-xs text-slate-500">Disabled.</p>
                </div>
              </div>
            )}
            {profileData.emailDigest ? (
              <div className="flex gap-3 relative">
                <div className="w-2 h-2 bg-indigo-600 rounded-full mt-1.5 shrink-0"></div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-slate-900 text-sm">Email Digest</p>
                  </div>
                  <p className="text-xs text-slate-500">Enabled for weekly progress reports.</p>
                </div>
              </div>
            ) : (
              <div className="flex gap-3 relative opacity-50">
                <div className="w-2 h-2 bg-slate-300 rounded-full mt-1.5 shrink-0"></div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-slate-900 text-sm">Email Digest</p>
                  </div>
                  <p className="text-xs text-slate-500">Disabled.</p>
                </div>
              </div>
            )}
          </div>
          <Link href="/profile/edit" className="w-full block text-center text-sm font-bold text-slate-700 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 py-3.5 rounded-xl active:scale-[0.98] hover:shadow-sm transition-all duration-300">
            Manage Alerts
          </Link>
        </Card>

        {/* Logout Button */}
        <button onClick={handleLogout} className="w-full bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 rounded-2xl py-4 font-bold flex items-center justify-center gap-2 active:scale-[0.98] hover:shadow-sm hover:-translate-y-0.5 transition-all duration-300 mt-8 group">
          <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-300" />
          Logout from Nalara
        </button>

        {/* Version Footer */}
        <p className="text-center text-[10px] text-slate-400 font-bold tracking-[0.2em] mt-8 uppercase">
          Nalara Axiom V2.4.0
        </p>
      </main>

      {/* Achievement Gallery Modal */}
      {showGallery && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 flex flex-col max-h-[80vh]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900">Achievement Gallery</h2>
              <button 
                onClick={() => setShowGallery(false)}
                className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              {profileData.badges.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {profileData.badges.map((badge, index) => (
                    <div key={index} className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center mb-3">
                        <Award className="w-6 h-6 text-indigo-600" />
                      </div>
                      <h3 className="font-bold text-slate-900 text-sm">{badge}</h3>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Award className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 font-medium">No badges earned yet.</p>
                  <p className="text-sm text-slate-400 mt-1">Keep practicing to earn rewards!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
