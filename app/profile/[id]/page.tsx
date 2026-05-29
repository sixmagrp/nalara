"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Lock, Flame, Award, Swords } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { getFollowStatus, getFollowCounts, toNalaraId, type FollowCounts } from "@/lib/social";
import FollowButton from "@/components/FollowButton";
import StudentCard from "@/components/StudentCard";
import type { UserProfile } from "@/lib/types";

function NalaraIdBadge({ userId }: { userId: string }) {
  const [copied, setCopied] = useState(false);
  const nalId = toNalaraId(userId);

  function handleCopy() {
    navigator.clipboard.writeText(nalId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <button
      onClick={handleCopy}
      title="Salin Nalara ID"
      className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-mono text-slate-500 transition-colors"
    >
      {copied ? "Tersalin!" : nalId}
    </button>
  );
}

export default function PublicProfilePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [counts, setCounts] = useState<FollowCounts>({ followers: 0, following: 0 });
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const isOwnProfile = user?.uid === id;

  useEffect(() => {
    if (isOwnProfile) {
      router.replace("/profile");
      return;
    }
    loadProfile();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isOwnProfile]);

  async function loadProfile() {
    setLoading(true);
    const supabase = createClient();

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error || !data) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setProfile(data as UserProfile);

    const [followCounts, followStatus] = await Promise.all([
      getFollowCounts(id),
      user ? getFollowStatus(id) : Promise.resolve(false),
    ]);

    setCounts(followCounts);
    setIsFollowing(followStatus);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="w-full max-w-[680px] mx-auto px-4 py-16 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="w-full max-w-[680px] mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-slate-500 font-medium">Profil tidak ditemukan.</p>
        <Link href="/" className="text-indigo-600 font-bold text-sm hover:underline">
          Kembali ke beranda
        </Link>
      </div>
    );
  }

  if (!profile.is_public_card) {
    return (
      <div className="w-full max-w-[680px] mx-auto px-4 py-16 flex flex-col items-center gap-4 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
          <Lock className="w-7 h-7 text-slate-400" />
        </div>
        <h2 className="text-xl font-black text-slate-900">Profil Privat</h2>
        <p className="text-slate-500 text-sm max-w-xs">
          Scholar ini mengatur profilnya sebagai privat.
        </p>
        <Link href="/" className="mt-2 text-indigo-600 font-bold text-sm hover:underline">
          Kembali ke beranda
        </Link>
      </div>
    );
  }

  const displayName = profile.display_name || "Scholar";
  const avatarUrl =
    profile.photo_url ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}&backgroundColor=1e293b`;

  const cardUser = {
    uid: profile.id,
    id: profile.id,
    displayName: profile.display_name,
    email: profile.email,
    photoURL: profile.photo_url,
    avatarUrl: profile.photo_url,
  };

  return (
    <div className="w-full max-w-[680px] mx-auto px-4 py-6 sm:py-10 space-y-6 font-sans">
      {/* Back */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 text-sm font-semibold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali
      </Link>

      {/* Header card */}
      <div className="bg-gradient-to-b from-indigo-100/60 to-white rounded-[2rem] p-6 flex flex-col items-center text-center gap-4 border border-white shadow-[0_8px_30px_rgb(0,0,0,0.02)]">
        {/* Avatar */}
        <div className="w-24 h-24 rounded-full bg-slate-900 overflow-hidden border-4 border-white shadow-md">
          <Image
            src={avatarUrl}
            alt={displayName}
            width={96}
            height={96}
            unoptimized
            className="w-full h-full object-cover opacity-80"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Name */}
        <div>
          <h1 className="text-2xl font-black text-slate-900">{displayName}</h1>
          <NalaraIdBadge userId={id} />
          {/* Follow counts */}
          <p className="text-slate-500 text-sm mt-1 font-medium">
            <span className="text-slate-900 font-bold">{counts.followers.toLocaleString()}</span>
            {" Followers  ·  "}
            <span className="text-slate-900 font-bold">{counts.following.toLocaleString()}</span>
            {" Following"}
          </p>
        </div>

        {/* Stats row */}
        <div className="flex gap-3">
          <div className="bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-bold shadow-sm">
            <Award className="w-4 h-4 text-yellow-400" />
            Lv.{profile.current_level} · {profile.total_points.toLocaleString()} pts
          </div>
          <div className="bg-orange-50 border border-orange-100 text-orange-700 px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-bold">
            <Flame className="w-4 h-4" />
            {profile.streak_count} day streak
          </div>
        </div>

        {/* Action buttons — only shown when viewing someone else's public profile */}
        {user && !isOwnProfile && (
          <div className="flex gap-3 mt-1">
            <FollowButton
              targetId={id}
              initialIsFollowing={isFollowing}
              onFollowChange={(following) => {
                setIsFollowing(following);
                setCounts((prev) => ({
                  ...prev,
                  followers: following ? prev.followers + 1 : prev.followers - 1,
                }));
              }}
            />
            {isFollowing && (
              <button
                onClick={() => router.push(`/duel?challenge=${id}`)}
                className="px-5 py-2 rounded-full text-sm font-bold bg-slate-900 text-white hover:bg-slate-700 active:scale-95 transition-all duration-200 flex items-center gap-2"
              >
                <Swords className="w-4 h-4" />
                DUEL
              </button>
            )}
          </div>
        )}
      </div>

      {/* Student Card */}
      <section>
        <p className="text-xs font-black tracking-[0.2em] text-indigo-600 uppercase mb-3">Scholar Card</p>
        <div className="flex justify-center">
          <StudentCard
            user={cardUser}
            userProfile={profile}
            themeId={profile.card_config?.themeId ?? "default"}
            selectedBadges={profile.card_config?.badgeIds ?? []}
          />
        </div>
      </section>
    </div>
  );
}
