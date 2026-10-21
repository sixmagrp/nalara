"use client";

import Link from 'next/link';
import { ArrowLeft, User, Pencil, ShieldCheck, Award, BookOpen, Plus, Bell, Gift, Loader2, Check, X } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import BrandMark from '@/components/BrandMark';

interface UserProfileData {
  thinkMode: boolean;
  difficultyDefault: string;
  interests: string[];
  pushNotifications: boolean;
  emailDigest: boolean;
  showcasedRewards: string[];
  scholarLevel: string;
  displayName: string;
  photoURL: string;
}

const DEFAULT_PROFILE: UserProfileData = {
  thinkMode: true,
  difficultyDefault: "Advanced / Calculus II",
  interests: ["Algebra", "Calculus", "Set Theory"],
  pushNotifications: true,
  emailDigest: false,
  showcasedRewards: ["Top 5% Thinker", "7-Day Streak"],
  scholarLevel: "Novice",
  displayName: "",
  photoURL: ""
};

export default function EditProfilePage() {
  const { user, metadata, profile, loading: authLoading, updateProfile, refreshProfile } = useAuth();
  const router = useRouter();

  const [profileData, setProfileData] = useState<UserProfileData>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newTopicInput, setNewTopicInput] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!authLoading && metadata) {
      const prefs: any = metadata.preferences || {};
      setProfileData({
        thinkMode: prefs.thinkMode ?? DEFAULT_PROFILE.thinkMode,
        difficultyDefault: prefs.difficultyDefault ?? DEFAULT_PROFILE.difficultyDefault,
        interests: prefs.interests ?? DEFAULT_PROFILE.interests,
        pushNotifications: prefs.pushNotifications ?? DEFAULT_PROFILE.pushNotifications,
        emailDigest: prefs.emailDigest ?? DEFAULT_PROFILE.emailDigest,
        showcasedRewards: prefs.showcasedRewards ?? DEFAULT_PROFILE.showcasedRewards,
        scholarLevel: prefs.scholarLevel ?? DEFAULT_PROFILE.scholarLevel,
        displayName: profile?.display_name ?? "",
        photoURL: profile?.photo_url ?? "",
      });
      setLoading(false);
    }
  }, [metadata, profile, authLoading]);

  if (authLoading || !user || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7FEFB]">
        <Loader2 className="w-8 h-8 animate-spin text-[#22C55E]" />
      </div>
    );
  }

  const displayName = user.displayName || user.email?.split('@')[0] || "Scholar";
  const avatarUrl = user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}&backgroundColor=131b2e`;

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const { displayName, photoURL, ...rest } = profileData;

      await updateProfile({
        displayName: displayName,
        photoURL: photoURL,
        preferences: { ...(metadata?.preferences || {}), ...rest },
      });
      await refreshProfile();

      router.push("/profile");
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    router.push("/profile");
  };

  const toggleInterest = (interest: string) => {
    setProfileData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const toggleReward = (reward: string) => {
    setProfileData(prev => ({
      ...prev,
      showcasedRewards: prev.showcasedRewards.includes(reward)
        ? prev.showcasedRewards.filter(r => r !== reward)
        : [...prev.showcasedRewards, reward]
    }));
  };

  return (
    <div className="min-h-screen bg-[#F7FEFB] text-[#0D1F15] pb-24 font-sans">
      <header className="sticky top-0 bg-[#F7FEFB]/80 backdrop-blur-xl z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/profile" className="p-2 -ml-2 text-[#0D1F15] hover:bg-[#DCFCE7] rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div className="flex items-center gap-2 text-2xl font-black tracking-tighter text-[#22C55E]">
            <BrandMark size={36} />
            <span>NALARA</span>
          </div>
        </div>
        <div className="w-9 h-9 rounded-full bg-[#DCFCE7] flex items-center justify-center text-[#22C55E]">
          <User className="w-5 h-5" />
        </div>
      </header>

      <main className="px-6 max-w-md mx-auto mt-8 space-y-10">
        <div className="flex flex-col items-center">
          <div className="relative mb-4">
            <div className="w-32 h-32 rounded-[2.5rem] bg-[#1A2E1F] overflow-hidden shadow-[0_20px_40px_rgba(19,27,46,0.06)] relative">
                <Image 
                  src={profileData.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profileData.displayName || 'Scholar'}&backgroundColor=131b2e`} 
                  alt="Profile" 
                  width={128}
                  height={128}
                  unoptimized
                  className="w-full h-full object-cover opacity-80" 
                />
              </div>
            </div>
            <h1 className="text-3xl font-black tracking-tight text-[#0D1F15]">{profileData.displayName || "Scholar"}</h1>
          <p className="text-[#4B6B57] font-medium mt-1">Scholar ID: #{user.uid.substring(0, 5).toUpperCase()}</p>
        </div>

        <section className="bg-white rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
          <h2 className="text-xl font-bold text-[#0D1F15] mb-6">Identity & Reach</h2>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-[#4B6B57] mb-2 ml-4">Full Name</label>
              <input 
                type="text" 
                value={profileData.displayName} 
                onChange={(e) => setProfileData({...profileData, displayName: e.target.value})}
                placeholder="Enter your name"
                className="w-full bg-[#DCFCE7] text-[#0D1F15] font-medium rounded-[2rem] px-6 py-4 focus:outline-none focus:bg-white focus:shadow-[0_20px_40px_rgba(19,27,46,0.06)] transition-all" 
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-[#4B6B57] mb-2 ml-4">Profile Photo URL</label>
              <input 
                type="text" 
                value={profileData.photoURL} 
                onChange={(e) => setProfileData({...profileData, photoURL: e.target.value})}
                placeholder="Paste an image URL (e.g. from Google or Discord)"
                className="w-full bg-[#DCFCE7] text-[#0D1F15] font-medium rounded-[2rem] px-6 py-4 focus:outline-none focus:bg-white focus:shadow-[0_20px_40px_rgba(19,27,46,0.06)] transition-all" 
              />
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2 ml-4">Leave blank to use a dynamic avatar based on your name</p>
            </div>
            <div>
              <label className="block text-sm font-bold text-[#4B6B57] mb-2 ml-4">Email Address (Read-only)</label>
              <div className="w-full bg-[#DCFCE7] text-[#4B6B57] font-medium rounded-[2rem] px-6 py-4 flex items-center justify-between opacity-70">
                <span>{user.email}</span>
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
          <h2 className="text-xl font-bold text-[#0D1F15] mb-6">Security</h2>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-[#4B6B57] mb-2 ml-4">Kata Sandi</label>
              <div className="w-full bg-[#DCFCE7] text-[#4B6B57] font-medium rounded-[2rem] px-6 py-4 flex items-center justify-between">
                <span className="tracking-widest font-black mt-1">••••••••••••</span>
                <Link
                  href={`/auth?mode=reset`}
                  className="bg-white text-[#22C55E] px-5 py-2 rounded-full text-sm font-bold shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all"
                >
                  Ubah
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-[#0D1F15] mb-6 px-2">Scholar Level</h2>
          <div className="space-y-4">
            <div 
              onClick={() => setProfileData({...profileData, scholarLevel: "Novice"})}
              className={`rounded-[2rem] p-6 flex items-start gap-4 cursor-pointer transition-all ${profileData.scholarLevel === "Novice" ? "bg-gradient-to-br from-[#22C55E] to-[#16A34A] text-white shadow-[0_20px_40px_rgba(34,197,94,0.2)]" : "bg-[#DCFCE7] text-[#0D1F15]"}`}
            >
              <BookOpen className={`w-6 h-6 shrink-0 ${profileData.scholarLevel === "Novice" ? "text-white" : "text-[#22C55E]"}`} />
              <div>
                <h3 className="font-bold">Novice</h3>
                <p className={`text-sm mt-1 ${profileData.scholarLevel === "Novice" ? "text-white/80" : "text-[#4B6B57]"}`}>Foundational axioms</p>
              </div>
            </div>
            <div 
              onClick={() => setProfileData({...profileData, scholarLevel: "Specialist"})}
              className={`rounded-[2rem] p-6 flex items-start gap-4 cursor-pointer transition-all ${profileData.scholarLevel === "Specialist" ? "bg-gradient-to-br from-[#22C55E] to-[#16A34A] text-white shadow-[0_20px_40px_rgba(34,197,94,0.2)]" : "bg-[#DCFCE7] text-[#0D1F15]"}`}
            >
              <Award className={`w-6 h-6 shrink-0 ${profileData.scholarLevel === "Specialist" ? "text-white" : "text-[#22C55E]"}`} />
              <div>
                <h3 className="font-bold">Specialist</h3>
                <p className={`text-sm mt-1 ${profileData.scholarLevel === "Specialist" ? "text-white/80" : "text-[#4B6B57]"}`}>Advanced derivation</p>
              </div>
            </div>
            <div
              onClick={() => setProfileData({...profileData, scholarLevel: "Master"})}
              className={`rounded-[2rem] p-6 flex items-start gap-4 cursor-pointer transition-all ${profileData.scholarLevel === "Master" ? "bg-gradient-to-br from-[#22C55E] to-[#16A34A] text-white shadow-[0_20px_40px_rgba(34,197,94,0.2)]" : "bg-[#DCFCE7] text-[#0D1F15]"}`}
            >
              <Award className={`w-6 h-6 shrink-0 ${profileData.scholarLevel === "Master" ? "text-white" : "text-[#0D1F15]"}`} />
              <div>
                <h3 className="font-bold">Master</h3>
                <p className={`text-sm mt-1 ${profileData.scholarLevel === "Master" ? "text-white/80" : "text-[#4B6B57]"}`}>Theoretic architecture</p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
          <h2 className="text-xl font-bold text-[#0D1F15] mb-6">Learning Preferences</h2>
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-[#0D1F15]">Think Mode</h3>
                <p className="text-sm text-[#4B6B57] mt-1">Prioritizes proof-based logic</p>
              </div>
              <div 
                onClick={() => setProfileData({...profileData, thinkMode: !profileData.thinkMode})}
                className={`w-14 h-8 rounded-full relative shrink-0 transition-colors cursor-pointer ${profileData.thinkMode ? "bg-[#22C55E] shadow-[0_10px_20px_rgba(34,197,94,0.2)]" : "bg-[#DCFCE7]"}`}
              >
                <div className={`w-6 h-6 bg-white rounded-full absolute top-1 shadow-sm transition-transform ${profileData.thinkMode ? "right-1" : "left-1"}`}></div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-[#4B6B57] mb-2 ml-4">Difficulty Default</label>
              <select 
                value={profileData.difficultyDefault}
                onChange={(e) => setProfileData({...profileData, difficultyDefault: e.target.value})}
                className="w-full bg-[#DCFCE7] text-[#0D1F15] font-medium rounded-[2rem] px-6 py-4 focus:outline-none focus:bg-white focus:shadow-[0_20px_40px_rgba(19,27,46,0.06)] transition-all appearance-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced / Calculus II">Advanced / Calculus II</option>
                <option value="Expert">Expert</option>
              </select>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
          <h2 className="text-xl font-bold text-[#0D1F15] mb-6">Intellectual Interests</h2>
          <div className="flex flex-wrap gap-3">
            {profileData.interests.map(interest => (
              <span key={interest} className="bg-[#22C55E] text-white px-5 py-2.5 rounded-full text-sm font-medium flex items-center gap-2">
                {interest}
                <span onClick={() => toggleInterest(interest)} className="opacity-60 text-xs cursor-pointer hover:opacity-100 transition-opacity">✕</span>
              </span>
            ))}
            {newTopicInput !== null && (
              <div className="flex items-center gap-2 bg-[#DCFCE7] rounded-full px-4 py-1.5">
                <input
                  autoFocus
                  type="text"
                  value={newTopicInput}
                  onChange={e => setNewTopicInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      const t = newTopicInput.trim();
                      if (t && !profileData.interests.includes(t)) toggleInterest(t);
                      setNewTopicInput("");
                    } else if (e.key === 'Escape') {
                      setNewTopicInput("");
                    }
                  }}
                  placeholder="Nama topik..."
                  className="bg-transparent outline-none text-sm text-[#0D1F15] font-medium w-32 placeholder:text-[#4B6B57]/60"
                />
                <button
                  onClick={() => {
                    const t = newTopicInput.trim();
                    if (t && !profileData.interests.includes(t)) toggleInterest(t);
                    setNewTopicInput("");
                  }}
                  className="text-[#22C55E] hover:text-[#16A34A]"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            )}
            <button
              onClick={() => setNewTopicInput("")}
              className="bg-[#DCFCE7] text-[#22C55E] px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 hover:bg-[#bbf7d0] transition-colors"
            >
              <Plus className="w-4 h-4" /> Tambah Topik
            </button>
          </div>
        </section>

        <section className="bg-white rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 shadow-[0_20px_40px_rgba(19,27,46,0.06)]">
          <h2 className="text-xl font-bold text-[#0D1F15] mb-6">Rewards Display</h2>
          <p className="text-sm text-[#4B6B57] mb-6">Choose which achievements to showcase on your public profile.</p>
          <div className="space-y-4">
            <label 
              onClick={() => toggleReward("Top 5% Thinker")}
              className={`flex items-center gap-4 p-5 rounded-[2rem] cursor-pointer transition-all ${profileData.showcasedRewards.includes("Top 5% Thinker") ? "bg-gradient-to-br from-[#22C55E] to-[#16A34A] text-white shadow-[0_20px_40px_rgba(34,197,94,0.2)]" : "bg-[#DCFCE7] hover:bg-[#bbf7d0] text-[#0D1F15]"}`}
            >
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${profileData.showcasedRewards.includes("Top 5% Thinker") ? "border-white/30 border-4" : "border-[#0D1F15]/20"}`}>
                {profileData.showcasedRewards.includes("Top 5% Thinker") && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
              </div>
              <div className="flex-1">
                <h3 className="font-bold">Top 5% Thinker</h3>
                <p className={`text-sm ${profileData.showcasedRewards.includes("Top 5% Thinker") ? "text-white/80" : "text-[#4B6B57]"}`}>Calculus Module</p>
              </div>
              <Gift className={`w-6 h-6 ${profileData.showcasedRewards.includes("Top 5% Thinker") ? "text-white/80" : "text-[#0D1F15]/40"}`} />
            </label>
            <label 
              onClick={() => toggleReward("7-Day Streak")}
              className={`flex items-center gap-4 p-5 rounded-[2rem] cursor-pointer transition-all ${profileData.showcasedRewards.includes("7-Day Streak") ? "bg-gradient-to-br from-[#22C55E] to-[#16A34A] text-white shadow-[0_20px_40px_rgba(34,197,94,0.2)]" : "bg-[#DCFCE7] hover:bg-[#bbf7d0] text-[#0D1F15]"}`}
            >
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${profileData.showcasedRewards.includes("7-Day Streak") ? "border-white/30 border-4" : "border-[#0D1F15]/20"}`}>
                {profileData.showcasedRewards.includes("7-Day Streak") && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
              </div>
              <div className="flex-1">
                <h3 className="font-bold">7-Day Streak</h3>
                <p className={`text-sm ${profileData.showcasedRewards.includes("7-Day Streak") ? "text-white/80" : "text-[#4B6B57]"}`}>Consistent Practice</p>
              </div>
              <Gift className={`w-6 h-6 ${profileData.showcasedRewards.includes("7-Day Streak") ? "text-white/80" : "text-[#0D1F15]/40"}`} />
            </label>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-[#0D1F15] mb-6 px-2">Notifications</h2>
          <div className="space-y-4">
            <div 
              onClick={() => setProfileData({...profileData, pushNotifications: !profileData.pushNotifications})}
              className="bg-white rounded-[2.5rem] p-6 shadow-[0_20px_40px_rgba(19,27,46,0.06)] flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full bg-[#DCFCE7] flex items-center justify-center shrink-0 ${profileData.pushNotifications ? "text-[#22C55E]" : "text-[#0D1F15] opacity-60"}`}>
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#0D1F15]">Push Notifications</h3>
                  <p className="text-sm text-[#4B6B57] mt-1">Daily practice reminders</p>
                </div>
              </div>
              <div className={`w-14 h-8 rounded-full relative shrink-0 transition-colors ${profileData.pushNotifications ? "bg-[#22C55E] shadow-[0_10px_20px_rgba(34,197,94,0.2)]" : "bg-[#DCFCE7]"}`}>
                <div className={`w-6 h-6 bg-white rounded-full absolute top-1 shadow-sm transition-transform ${profileData.pushNotifications ? "right-1" : "left-1"}`}></div>
              </div>
            </div>

            <div 
              onClick={() => setProfileData({...profileData, emailDigest: !profileData.emailDigest})}
              className="bg-white rounded-[2.5rem] p-6 shadow-[0_20px_40px_rgba(19,27,46,0.06)] flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full bg-[#DCFCE7] flex items-center justify-center shrink-0 ${profileData.emailDigest ? "text-[#22C55E]" : "text-[#0D1F15] opacity-60"}`}>
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#0D1F15]">Email Digest</h3>
                  <p className="text-sm text-[#4B6B57] mt-1">Weekly progress reports</p>
                </div>
              </div>
              <div className={`w-14 h-8 rounded-full relative shrink-0 transition-colors ${profileData.emailDigest ? "bg-[#22C55E] shadow-[0_10px_20px_rgba(34,197,94,0.2)]" : "bg-[#DCFCE7]"}`}>
                <div className={`w-6 h-6 bg-white rounded-full absolute top-1 shadow-sm transition-transform ${profileData.emailDigest ? "right-1" : "left-1"}`}></div>
              </div>
            </div>
          </div>
        </section>

        <div className="space-y-4 pt-4">
          <button 
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-gradient-to-br from-[#22C55E] to-[#16A34A] text-white font-bold text-lg py-5 rounded-[3rem] shadow-[0_20px_40px_rgba(34,197,94,0.2)] hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {saving && <Loader2 className="w-5 h-5 animate-spin" />}
            {saving ? "Saving..." : "Update Knowledge Profile"}
          </button>
          <button 
            onClick={handleDiscard}
            disabled={saving}
            className="w-full text-[#0D1F15] font-bold text-lg py-5 rounded-[3rem] hover:bg-[#DCFCE7] transition-colors disabled:opacity-50"
          >
            Discard Changes
          </button>
        </div>
      </main>
    </div>
  );
}
