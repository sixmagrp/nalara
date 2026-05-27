"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Lock } from "lucide-react";
import StudentCard from "./StudentCard";
import FollowButton from "./FollowButton";
import { useAuth } from "./AuthProvider";
import { getFollowStatus, getFollowCounts, type FollowCounts } from "@/lib/social";

interface StudentCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUser: any;
  targetProfile: any;
  /** Explicit profile ID — override when targetUser.uid is absent */
  targetUserId?: string;
}

export default function StudentCardModal({
  isOpen,
  onClose,
  targetUser,
  targetProfile,
  targetUserId,
}: StudentCardModalProps) {
  const { user } = useAuth();

  const profileId = targetUserId || targetUser?.uid || targetProfile?.id;
  const isPublic = targetProfile?.isPublicCard !== false && targetProfile?.is_public_card !== false;
  const isOwnProfile = user?.uid === profileId;

  const [isFollowing, setIsFollowing] = useState(false);
  const [counts, setCounts] = useState<FollowCounts>({ followers: 0, following: 0 });

  useEffect(() => {
    if (!isOpen || !profileId || isOwnProfile) return;

    getFollowCounts(profileId).then(setCounts).catch(() => {});
    if (user) {
      getFollowStatus(profileId).then(setIsFollowing).catch(() => {});
    }
  }, [isOpen, profileId, isOwnProfile, user]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-[2.5rem] p-8 shadow-2xl flex flex-col items-center gap-6"
          >
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X className="w-6 h-6 text-slate-400" />
            </button>

            {isPublic ? (
              <>
                <div className="text-center mb-2">
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">Scholar Identity</h3>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">
                    Official Nalara Credential
                  </p>
                </div>

                <StudentCard
                  user={targetUser}
                  userProfile={targetProfile}
                  themeId={targetProfile?.cardConfig?.themeId ?? targetProfile?.card_config?.themeId}
                  selectedBadges={targetProfile?.cardConfig?.badgeIds ?? targetProfile?.card_config?.badgeIds}
                />

                {/* Follow counts */}
                {!isOwnProfile && (
                  <p className="text-slate-500 text-sm font-medium -mt-2">
                    <span className="text-slate-900 font-bold">
                      {counts.followers.toLocaleString()}
                    </span>
                    {" Followers  ·  "}
                    <span className="text-slate-900 font-bold">
                      {counts.following.toLocaleString()}
                    </span>
                    {" Following"}
                  </p>
                )}

                {/* Follow / Unfollow button */}
                {user && !isOwnProfile && profileId && (
                  <FollowButton
                    targetId={profileId}
                    initialIsFollowing={isFollowing}
                    onFollowChange={(following) => {
                      setIsFollowing(following);
                      setCounts((prev) => ({
                        ...prev,
                        followers: following ? prev.followers + 1 : prev.followers - 1,
                      }));
                    }}
                  />
                )}

                {isOwnProfile && (
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
                    This is your scholar identity
                  </p>
                )}
              </>
            ) : (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                  <Lock className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900">Identity Encrypted</h3>
                  <p className="text-slate-500 text-sm max-w-[240px] mx-auto mt-2">
                    This scholar has chosen to keep their identity card private.
                  </p>
                </div>

                {/* Still show Follow button even for private profiles */}
                {user && !isOwnProfile && profileId && (
                  <FollowButton
                    targetId={profileId}
                    initialIsFollowing={isFollowing}
                    onFollowChange={(following) => {
                      setIsFollowing(following);
                      setCounts((prev) => ({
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
