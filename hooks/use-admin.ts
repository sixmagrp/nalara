"use client";

import { useAuth } from "@/components/AuthProvider";

export function useAdmin() {
  const { user, profile, loading } = useAuth();

  // Allow either DB role === 'admin' OR a hard-coded super-admin email fallback
  const isAdmin =
    profile?.role === "admin" || user?.email === "falisaku79@gmail.com";

  return { isAdmin, isLoading: loading, user };
}
