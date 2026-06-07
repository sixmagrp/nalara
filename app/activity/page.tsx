"use client";

import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Users } from "lucide-react";
import ActivityFeed from "@/components/dashboard/ActivityFeed";

export default function ActivityPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7FEFB] flex items-center justify-center">
        <p className="text-slate-500">Memuat...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F7FEFB]">
      {/* Header */}
      <div className="bg-white border-b border-[#E2F0E8] sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <button className="p-2 hover:bg-[#F0FBF5] rounded-lg transition-colors">
                <ArrowLeft size={20} className="text-slate-700" />
              </button>
            </Link>
            <div className="flex items-center gap-2">
              <Users size={22} className="text-[#22C55E]" />
              <div>
                <h1 className="text-xl font-black text-[#0D1F15]">Aktivitas Teman</h1>
                <p className="text-xs text-slate-500">
                  Lihat apa yang dilakukan teman-teman kamu
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-[#E2F0E8] p-6 shadow-sm">
          <ActivityFeed userId={user.uid} />
        </div>
      </div>
    </div>
  );
}
