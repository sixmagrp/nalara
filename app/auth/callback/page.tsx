"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { Loader2 } from "lucide-react";

function CallbackHandler() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  // Capture `next` once — URL params change after the code is stripped by Supabase
  const nextRef = useRef<string | null>(null);
  if (nextRef.current === null) {
    nextRef.current = searchParams.get("next") ?? "/dashboard";
  }

  useEffect(() => {
    if (loading) return;
    if (user) {
      router.replace(nextRef.current!);
    } else {
      router.replace("/auth?error=oauth_failed");
    }
  }, [user, loading, router]);

  return null;
}

export default function AuthCallbackPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#faf8ff]">
      <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
      <p className="text-slate-500 font-medium">Signing you in…</p>
      <Suspense>
        <CallbackHandler />
      </Suspense>
    </div>
  );
}
