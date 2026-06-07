"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import NotificationPanel from "./NotificationPanel";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const supabase = createClient();

  // Fetch initial unread count
  useEffect(() => {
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
        setUnreadCount(count || 0);
      } catch (error) {
        console.error("Error fetching unread count:", error);
      }
    };

    fetchUnreadCount();
  }, []);

  // Subscribe to real-time notifications
  useEffect(() => {
    let channelRef: ReturnType<typeof supabase.channel> | null = null;

    const subscribeToNotifications = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      channelRef = supabase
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
            setUnreadCount((prev) => prev + 1);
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
            if (payload.new.read_at && !payload.old.read_at) {
              setUnreadCount((prev) => Math.max(0, prev - 1));
            }
          }
        )
        .subscribe();
    };

    subscribeToNotifications();

    return () => {
      channelRef?.unsubscribe();
    };
  }, [supabase]);

  return (
    <>
      <button
        onClick={() => setIsPanelOpen(!isPanelOpen)}
        className={cn(
          "relative p-2 rounded-lg transition-colors",
          isPanelOpen
            ? "bg-gray-100 dark:bg-gray-800"
            : "hover:bg-gray-100 dark:hover:bg-gray-800"
        )}
        aria-label="Notifikasi"
      >
        <Bell size={20} className="text-gray-700 dark:text-gray-200" />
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
