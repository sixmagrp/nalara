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
      <div className="fixed right-0 top-0 h-full w-96 max-w-[90vw] bg-white shadow-xl z-50 flex flex-col rounded-l-2xl border-l border-[#E2F0E8]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2F0E8]">
          <h2 className="font-black text-lg text-[#0D1F15]">Notifikasi</h2>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#F0FBF5] rounded-lg transition-colors"
          >
            <X size={18} className="text-slate-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#E2F0E8]">
          <button
            onClick={() => setTab("notifications")}
            className={cn(
              "flex-1 py-3 text-sm font-semibold transition-colors",
              tab === "notifications"
                ? "border-b-2 border-[#22C55E] text-[#22C55E]"
                : "text-slate-400 hover:text-slate-600"
            )}
          >
            Notifikasi {unreadCount > 0 && `(${unreadCount})`}
          </button>
          <button
            onClick={() => setTab("messages")}
            className={cn(
              "flex-1 py-3 text-sm font-semibold transition-colors",
              tab === "messages"
                ? "border-b-2 border-[#22C55E] text-[#22C55E]"
                : "text-slate-400 hover:text-slate-600"
            )}
          >
            Pesan (0)
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {tab === "notifications" && (
            <div className="p-3 space-y-1">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="text-xs text-[#22C55E] hover:text-[#16A34A] font-semibold mb-2 block"
                >
                  Tandai semua baca
                </button>
              )}

              {loading ? (
                <div className="py-8 text-center text-slate-400">
                  <p className="text-sm">Memuat...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="py-8 text-center text-slate-400">
                  <p className="text-sm">Tidak ada notifikasi</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    {...notification}
                    onMarkAsRead={handleMarkAsRead}
                  />
                ))
              )}
            </div>
          )}

          {tab === "messages" && (
            <div className="p-4 text-center text-slate-400 py-8">
              <p className="mb-4 text-sm">Tidak ada pesan baru</p>
              <Link href="/chat">
                <button className="px-4 py-2 rounded-xl border border-[#E2F0E8] hover:bg-[#F0FBF5] text-sm font-semibold text-slate-600 transition-colors">
                  Buka Chat
                </button>
              </Link>
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="border-t border-[#E2F0E8] p-4">
            <Link href="/notifications" onClick={onClose}>
              <button className="w-full text-center text-sm text-[#22C55E] hover:text-[#16A34A] font-semibold flex items-center justify-center gap-1 transition-colors">
                Lihat semua notifikasi
                <ChevronRight size={15} />
              </button>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
