"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import NotificationItem from "./NotificationItem";
import { X, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Notification {
  id: string;
  type: string;
  title: string;
  body?: string;
  action_url?: string;
  read_at?: string | null;
  created_at: string;
  action_data?: Record<string, any>;
}

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const [tab, setTab] = useState<"notifications" | "messages">("notifications");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (!isOpen) return;
    
    const fetchNotifications = async () => {
      try {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const { data, error } = await supabase
          .from("notifications")
          .select("*")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: false })
          .limit(10);

        if (error) throw error;
        setNotifications(data || []);
        
        // Count unread
        const unread = (data || []).filter(n => !n.read_at).length;
        setUnreadCount(unread);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [isOpen]);

  const handleMarkAsRead = async (id: string) => {
    try {
      const supabase = createClient();
      await supabase
        .from("notifications")
        .update({ read_at: new Date().toISOString() })
        .eq("id", id);

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      await supabase
        .from("notifications")
        .update({ read_at: new Date().toISOString() })
        .eq("user_id", session.user.id)
        .is("read_at", null);

      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read_at: new Date().toISOString() }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/20 z-40" onClick={onClose} />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-96 max-w-[90vw] bg-white dark:bg-gray-900 shadow-lg z-50 flex flex-col rounded-l-lg">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="font-bold text-lg">Notifikasi</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setTab("notifications")}
            className={cn(
              "flex-1 py-3 text-sm font-medium transition-colors",
              tab === "notifications"
                ? "border-b-2 border-green-500 text-green-600"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            )}
          >
            Notifikasi ({unreadCount})
          </button>
          <button
            onClick={() => setTab("messages")}
            className={cn(
              "flex-1 py-3 text-sm font-medium transition-colors",
              tab === "messages"
                ? "border-b-2 border-green-500 text-green-600"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            )}
          >
            Pesan (0)
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {tab === "notifications" && (
            <div className="p-3 space-y-2">
              {/* Mark all as read button */}
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="text-xs text-green-600 hover:text-green-700 font-medium mb-3"
                >
                  Tandai semua baca
                </button>
              )}

              {/* Notifications list */}
              {loading ? (
                <div className="py-8 text-center text-gray-500">
                  <p>Memuat...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="py-8 text-center text-gray-500">
                  <p>Tidak ada notifikasi</p>
                </div>
              ) : (
                <>
                  {notifications.map((notification) => (
                    <NotificationItem
                      key={notification.id}
                      {...notification}
                      onMarkAsRead={handleMarkAsRead}
                    />
                  ))}
                </>
              )}
            </div>
          )}

          {tab === "messages" && (
            <div className="p-4 text-center text-gray-500 py-8">
              <p className="mb-4">Tidak ada pesan baru</p>
              <Link href="/chat">
                <button className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 text-sm font-medium">
                  Buka Chat
                </button>
              </Link>
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="border-t border-gray-200 dark:border-gray-700 p-4">
            <Link href="/notifications" onClick={onClose}>
              <button className="w-full text-center text-sm text-green-600 hover:text-green-700 font-medium flex items-center justify-center gap-1">
                Lihat semua notifikasi
                <ChevronRight size={16} />
              </button>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
