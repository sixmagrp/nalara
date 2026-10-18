"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import NotificationPanel from "./NotificationPanel";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);
  if (!supabaseRef.current) supabaseRef.current = createClient();
  const supabase = supabaseRef.current;

  // Fetch initial unread count
  useEffect(() => {
    let active = true;

    const fetchUnreadCount = async () => {
      try {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const { count, error } = await supabase
          .from("notifications")
          .select("*", { count: "exact", head: true })
          .eq("user_id", session.user.id)
          .is("read_at", null);

        if (error) throw error;
        if (active) setUnreadCount(count || 0);
      } catch (error) {
        console.error("Error fetching unread count:", error);
      }
    };

    fetchUnreadCount();

    return () => {
      active = false;
    };
  }, []);

  // Subscribe to real-time notifications
  useEffect(() => {
    let active = true;
    let channelRef: ReturnType<typeof supabase.channel> | null = null;

    const subscribeToNotifications = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!active || !session) return;

      const channel = supabase
        .channel(`notifications:${session.user.id}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${session.user.id}`,
          },
          () => {
            if (active) setUnreadCount((prev) => prev + 1);
          }
        )
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${session.user.id}`,
          },
          (payload) => {
            if (active && payload.new.read_at && !payload.old.read_at) {
              setUnreadCount((prev) => Math.max(0, prev - 1));
            }
          }
        );

      // Store the channel before subscribe so cleanup can always remove it.
      channelRef = channel;
      if (active) channel.subscribe();
      else await supabase.removeChannel(channel);
    };

    subscribeToNotifications();

    return () => {
      active = false;
      if (channelRef) void supabase.removeChannel(channelRef);
    };
  }, [supabase]);

  return (
    <>
      <button
        onClick={() => setIsPanelOpen(!isPanelOpen)}
        className={cn(
          "relative p-2 rounded-lg transition-colors",
          isPanelOpen
            ? "bg-[#F0FBF5]"
            : "hover:bg-[#F0FBF5]"
        )}
        aria-label="Notifikasi"
      >
        <Bell size={20} className="text-slate-600" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      <NotificationPanel isOpen={isPanelOpen} onClose={() => setIsPanelOpen(false)} />
    </>
  );
}
