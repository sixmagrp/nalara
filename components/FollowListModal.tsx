"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import Image from "next/image";
import { useAuth } from "./AuthProvider";
import FollowButton from "./FollowButton";
import {
  getFollowersList,
  getFollowingList,
  getFollowStatus,
  type FollowListItem,
} from "@/lib/social";

interface FollowListModalProps {
  isOpen: boolean;
  onClose: () => void;
  profileId: string;
  mode: "followers" | "following";
  initialCount: number;
}

interface ListItemWithFollowState extends FollowListItem {
  isFollowing: boolean;
}

export default function FollowListModal({
  isOpen,
  onClose,
  profileId,
  mode,
  initialCount,
}: FollowListModalProps) {
  const { user } = useAuth();
  const [items, setItems] = useState<ListItemWithFollowState[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);

    const fetchList = mode === "followers"
      ? getFollowersList(profileId)
      : getFollowingList(profileId);

    fetchList
      .then(async (profiles) => {
        if (!user || profiles.length === 0) {
          setItems(profiles.map((p) => ({ ...p, isFollowing: false })));
          return;
        }
        // batch check follow status for current user
        const statusChecks = profiles.map((p) =>
          p.id === user.uid
            ? Promise.resolve(false)
            : getFollowStatus(p.id).catch(() => false)
        );
        const statuses = await Promise.all(statusChecks);
        setItems(profiles.map((p, i) => ({ ...p, isFollowing: statuses[i] })));
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [isOpen, profileId, mode, user]);

  const title = mode === "followers" ? "Followers" : "Following";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="relative w-full max-w-md bg-white rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl flex flex-col max-h-[80vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-slate-100 shrink-0">
              <div>
                <h3 className="text-xl font-black text-slate-900">{title}</h3>
                <p className="text-xs text-slate-400 font-bold mt-0.5">
                  {initialCount.toLocaleString()} {title.toLowerCase()}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* List */}
            <div className="overflow-y-auto flex-1 px-4 py-3">
              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="w-6 h-6 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
                </div>
              ) : items.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <p className="font-bold text-sm">Belum ada {title.toLowerCase()}.</p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {items.map((item) => {
                    const name = item.display_name || "Scholar";
                    const avatar =
                      item.photo_url ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}&backgroundColor=1e293b`;
                    const isMe = user?.uid === item.id;

                    return (
                      <li
                        key={item.id}
                        className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 transition-colors"
                      >
                        <div className="w-11 h-11 rounded-full bg-slate-900 overflow-hidden border-2 border-white shadow-sm shrink-0">
                          <Image
                            src={avatar}
                            alt={name}
                            width={44}
                            height={44}
                            unoptimized
                            className="w-full h-full object-cover opacity-80"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-900 text-sm truncate">{name}</p>
                          <p className="text-[11px] text-slate-400 font-medium">
                            Lv.{item.current_level} · {item.total_points.toLocaleString()} pts
                          </p>
                        </div>
                        {user && !isMe && (
                          <FollowButton
                            targetId={item.id}
                            initialIsFollowing={item.isFollowing}
                            onFollowChange={(following) => {
                              setItems((prev) =>
                                prev.map((p) =>
                                  p.id === item.id ? { ...p, isFollowing: following } : p
                                )
                              );
                            }}
                          />
                        )}
                        {isMe && (
                          <span className="text-[10px] bg-indigo-600 text-white px-2 py-0.5 rounded-full font-black shrink-0">
                            YOU
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
