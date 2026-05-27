"use client";

import { useState, useTransition } from "react";
import { followUser, unfollowUser } from "@/lib/social";

interface FollowButtonProps {
  targetId: string;
  initialIsFollowing: boolean;
  onFollowChange?: (isFollowing: boolean) => void;
}

export default function FollowButton({
  targetId,
  initialIsFollowing,
  onFollowChange,
}: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isHovering, setIsHovering] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    startTransition(async () => {
      try {
        if (isFollowing) {
          await unfollowUser(targetId);
          setIsFollowing(false);
          onFollowChange?.(false);
        } else {
          await followUser(targetId);
          setIsFollowing(true);
          onFollowChange?.(true);
        }
      } catch (err: any) {
        console.error("[FollowButton]", err.message);
      }
    });
  };

  if (isFollowing) {
    return (
      <button
        onClick={handleClick}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        disabled={isPending}
        className={`
          px-5 py-2 rounded-full text-sm font-bold border transition-all duration-200
          ${isHovering
            ? "border-red-300 bg-red-50 text-red-600"
            : "border-indigo-300 bg-white text-indigo-600"
          }
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        {isPending ? "..." : isHovering ? "Unfollow" : "Following"}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className="px-5 py-2 rounded-full text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isPending ? "..." : "Follow"}
    </button>
  );
}
