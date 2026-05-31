"use client";

import { useState, useTransition } from "react";
import { followUser, unfollowUser } from "@/lib/social";

interface FollowButtonProps {
  targetId: string;
  initialIsFollowing: boolean;
  onFollowChange?: (isFollowing: boolean) => void;
  fullWidth?: boolean;
}

export default function FollowButton({
  targetId,
  initialIsFollowing,
  onFollowChange,
  fullWidth,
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

  const sizeClass = fullWidth ? "w-full py-3 text-base justify-center" : "px-5 py-2 text-sm";

  if (isFollowing) {
    return (
      <button
        onClick={handleClick}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        disabled={isPending}
        className={`
          flex items-center rounded-full font-bold border transition-all duration-200
          ${sizeClass}
          ${isHovering
            ? "border-red-300 bg-red-50 text-red-600"
            : "border-[#22C55E]/50 bg-white text-[#22C55E]"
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
      className={`flex items-center rounded-full font-bold bg-[#22C55E] text-white hover:bg-[#16A34A] active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${sizeClass}`}
    >
      {isPending ? "..." : "Follow"}
    </button>
  );
}
