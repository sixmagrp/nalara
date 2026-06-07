"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import NotificationItem from "@/components/notifications/NotificationItem";
import { ArrowLeft } from "lucide-react";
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

type FilterType = "all" | "duel_invite" | "duel_result" | "follow" | "achievement" | "system" | "daily_challenge";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      setFetchError(false);
      try {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { setLoading(false); return; }

        let query = supabase
          .from("notifications")
          .select("*")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: false });

        if (filter !== "all") {
          query = query.eq("type", filter);
        }

        const { data, error } = await query;
        if (error) throw error;
        setNotifications(data || []);
      } catch (error) {
        console.error("Error fetching notifications:", error);
        setFetchError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [filter]);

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
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const filterOptions: { label: string; value: FilterType }[] = [
    { label: "Semua", value: "all" },
    { label: "Duel", value: "duel_invite" },
    { label: "Sosial", value: "follow" },
    { label: "Achievement", value: "achievement" },
    { label: "System", value: "system" },
    { label: "Daily Challenge", value: "daily_challenge" },
  ];

  return (
    <div className="min-h-screen bg-[#F7FEFB]">
      {/* Header */}
      <div className="bg-white border-b border-[#E2F0E8] sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/dashboard">
              <button className="p-2 hover:bg-[#F0FBF5] rounded-lg transition-colors">
                <ArrowLeft size={20} className="text-slate-700" />
              </button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-[#0D1F15]">Semua Notifikasi</h1>
              <p className="text-sm text-slate-500">
                {notifications.length} notifikasi
              </p>
            </div>
            {notifications.some((n) => !n.read_at) && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-sm text-[#22C55E] hover:text-[#16A34A] font-semibold transition-colors"
              >
                Tandai semua baca
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors",
                  filter === option.value
                    ? "bg-[#22C55E] text-white shadow-sm"
                    : "bg-[#F0FBF5] text-slate-600 hover:bg-[#DCFCE7] border border-[#E2F0E8]"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {loading ? (
          <div className="bg-white rounded-2xl border border-[#E2F0E8] p-8 text-center">
            <p className="text-slate-500">Memuat...</p>
          </div>
        ) : fetchError ? (
          <div className="bg-white rounded-2xl border border-red-100 p-8 text-center">
            <p className="text-red-500 font-semibold mb-2">Gagal memuat notifikasi</p>
            <p className="text-slate-400 text-sm mb-4">Periksa koneksi internetmu dan coba lagi.</p>
            <button
              onClick={() => setFilter(f => f)}
              className="text-sm text-[#22C55E] font-bold hover:text-[#16A34A] transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2F0E8] p-8 text-center">
            <p className="text-slate-500">Tidak ada notifikasi</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E2F0E8] overflow-hidden">
            <div className="divide-y divide-[#E2F0E8]">
              {notifications.map((notification) => (
                <div key={notification.id} className="p-4">
                  <NotificationItem
                    {...notification}
                    onMarkAsRead={handleMarkAsRead}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
