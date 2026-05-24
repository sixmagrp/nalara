"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Session } from "@supabase/supabase-js";
import {
  AppUser,
  LegacyMetadata,
  UserProfile,
  legacyMetadataToDbPatch,
  profileToLegacyMetadata,
} from "@/lib/types";

interface AuthContextType {
  user: AppUser | null;
  profile: UserProfile | null;
  /** Camel-cased view of profile — drop-in replacement for the old Clerk `unsafeMetadata`. */
  metadata: LegacyMetadata | null;
  loading: boolean;

  signInWithGoogle: (redirectTo?: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  signUpWithEmail: (
    email: string,
    password: string,
    name: string
  ) => Promise<{ error: string | null }>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  logout: () => Promise<void>;

  /** Patch profile in DB. Accepts camelCase keys (legacy unsafeMetadata shape). */
  updateProfile: (patch: Partial<LegacyMetadata>) => Promise<void>;
  /** Force refresh profile data from DB. */
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  metadata: null,
  loading: true,
  signInWithGoogle: async (_redirectTo?: string) => {},
  signInWithEmail: async () => ({ error: null }),
  signUpWithEmail: async () => ({ error: null }),
  resetPassword: async () => ({ error: null }),
  logout: async () => {},
  updateProfile: async () => {},
  refreshProfile: async () => {},
});

export const useAuth = () => useContext(AuthContext);

const IS_DEV = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const MOCK_USER: AppUser = {
  uid: "mock-user-id-12345",
  email: "mockscholar@nalara.edu",
  displayName: "Mock Scholar",
  photoURL: "https://api.dicebear.com/7.x/avataaars/svg?seed=MockScholar&backgroundColor=131b2e",
};

const DEFAULT_MOCK_PROFILE: UserProfile = {
  id: "mock-user-id-12345",
  email: "mockscholar@nalara.edu",
  display_name: "Mock Scholar",
  photo_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=MockScholar&backgroundColor=131b2e",
  role: "admin",
  gems: 1000,
  streak_count: 5,
  daily_questions_done: 2,
  total_questions_done: 50,
  total_points: 3500,
  accuracy: 85,
  current_level: 3,
  mastery: 45,
  learning_path_progress: 30,
  domain_proficiency: {
    "Penalaran Umum": 60,
    "Pengetahuan Kuantitatif": 40,
    "Pemahaman Umum": 20,
    "PBM": 30,
    "Lit. Bahasa Indonesia": 80,
    "Lit. Bahasa Inggris": 50,
    "Penalaran Matematika": 10,
    "Matematika SMA": 5,
  },
  inventory: {
    streakFreezes: 2,
    unlockedThemes: ["default"],
    unlockedTryouts: ["snbt-2024-1"],
  },
  earned_secret_badges: ["alpha_tester"],
  card_config: {
    themeId: "default",
    badgeIds: ["alpha_tester"],
  },
  is_public_card: true,
  completed_lessons: {
    "penalaran-umum": [1, 2],
  },
  preferences: {
    thinkMode: true,
    tryoutScores: {
      "snbt-2024-1": 680,
    },
    dailyStats: {},
  },
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

function sessionToAppUser(session: Session | null, profile: UserProfile | null): AppUser | null {
  if (IS_DEV && !session) {
    return MOCK_USER;
  }
  if (!session?.user) return null;
  return {
    uid: session.user.id,
    email: session.user.email || null,
    displayName:
      profile?.display_name ||
      (session.user.user_metadata?.full_name as string) ||
      (session.user.user_metadata?.name as string) ||
      session.user.email?.split("@")[0] ||
      null,
    photoURL:
      profile?.photo_url ||
      (session.user.user_metadata?.avatar_url as string) ||
      null,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // IMPORTANT: useState lazy init makes the supabase client stable across renders,
  // so useEffect below doesn't re-fire on every render (which used to cause blank-screen flicker).
  const [supabase] = useState(() => createClient());
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Keep refs of session and profile to prevent stale closures and avoid duplicate fetches
  const sessionRef = React.useRef<Session | null>(null);
  const profileRef = React.useRef<UserProfile | null>(null);

  React.useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  React.useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const fetchProfile = useCallback(
    async (userId: string) => {
      console.log("[AUTH DEBUG] fetchProfile started for userId:", userId);
      const startTime = Date.now();
      try {
        // Diagnostic raw fetch
        try {
          const { data: { session: currentSession } } = await supabase.auth.getSession();
          console.log("[AUTH DEBUG] Diagnostic raw fetch starting with token length:", currentSession?.access_token?.length);
          const rawStart = Date.now();
          const res = await window.fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}&select=*`, {
            headers: {
              apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
              Authorization: currentSession ? `Bearer ${currentSession.access_token}` : ""
            }
          });
          console.log("[AUTH DEBUG] Diagnostic raw fetch HTTP status:", res.status, "in", Date.now() - rawStart, "ms");
          const text = await res.text();
          console.log("[AUTH DEBUG] Diagnostic raw fetch response preview:", text.substring(0, 100));
        } catch (fetchErr: any) {
          console.error("[AUTH DEBUG] Diagnostic raw fetch failed:", fetchErr.message || fetchErr);
        }

        console.log("[AUTH DEBUG] fetchProfile sending select query to profiles...");
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single();

        console.log("[AUTH DEBUG] fetchProfile query returned in", Date.now() - startTime, "ms. Data:", data ? "Success" : "Empty", "Error:", error?.message || "None");

        // Handle RLS policy errors gracefully
        if (error && error.message?.includes("policy")) {
          console.warn("Profile RLS policy issue - user can still access app", error.message);
          return null;
        }

        // Auto-create missing profile if trigger failed or user was migrated
        if (error && error.code === 'PGRST116') {
          console.log("[AUTH DEBUG] Profile not found (PGRST116). Attempting to auto-create profile...");
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const insertData = {
              id: user.id,
              email: user.email,
              display_name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || "Scholar",
              photo_url: user.user_metadata?.avatar_url || null
            };
            console.log("[AUTH DEBUG] Inserting new profile row:", insertData);
            const insertRes = await supabase.from('profiles').insert(insertData);
            console.log("[AUTH DEBUG] Profile insert returned:", insertRes.error ? insertRes.error.message : "Success");
            
            console.log("[AUTH DEBUG] Retrying select query to profiles...");
            const { data: newData, error: newError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', userId)
              .single();
            console.log("[AUTH DEBUG] Retry select query returned:", newData ? "Success" : "Empty", "Error:", newError?.message || "None");
            if (!newError && newData) return newData as UserProfile;
          }
          console.error("Failed to create/fetch profile for new user");
          return null;
        }

        if (error) {
          console.error("Failed to fetch profile:", error.message);
          return null;
        }
        return data as UserProfile;
      } catch (err: any) {
        console.error("[AUTH DEBUG] Exception inside fetchProfile:", err.message || err);
        return null;
      }
    },
    [supabase]
  );

  const refreshProfile = useCallback(async () => {
    if (!session?.user) return;
    const p = await fetchProfile(session.user.id);
    setProfile(p);
  }, [session, fetchProfile]);

  useEffect(() => {
    let mounted = true;
    let timeoutId: NodeJS.Timeout;

    console.log("[AUTH DEBUG] useEffect mounted. Setting 8s timeout...");
    timeoutId = setTimeout(() => {
      if (mounted) {
        console.warn("[AUTH DEBUG] Auth loading timeout after 8s — setting loading to false");
        setLoading(false);
      }
    }, 8000);

    console.log("[AUTH DEBUG] Triggering supabase.auth.getSession()...");
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      
      const currentSession = data.session;
      console.log("[AUTH DEBUG] getSession completed. Session found:", !!currentSession, "User email:", currentSession?.user?.email);
      setSession(currentSession);

      if (currentSession?.user) {
        try {
          if (!profileRef.current || profileRef.current.id !== currentSession.user.id) {
            console.log("[AUTH DEBUG] Calling fetchProfile from getSession init...");
            const p = await fetchProfile(currentSession.user.id);
            if (mounted) {
              setProfile(p);
              console.log("[AUTH DEBUG] Profile successfully set from getSession init:", p ? "Valid" : "Null");
            }
          }
        } catch (e) {
          console.error("[AUTH] Failed to load profile on init:", e);
        }
      } else if (IS_DEV) {
        console.log("[AUTH DEBUG] No session. Loading mock profile (IS_DEV = true)...");
        const stored = localStorage.getItem("nalara_mock_profile");
        let mockP: UserProfile;
        if (stored) {
          try {
            mockP = JSON.parse(stored);
          } catch {
            mockP = DEFAULT_MOCK_PROFILE;
          }
        } else {
          mockP = DEFAULT_MOCK_PROFILE;
          localStorage.setItem("nalara_mock_profile", JSON.stringify(DEFAULT_MOCK_PROFILE));
        }
        setProfile(mockP);
      }

      if (mounted) {
        console.log("[AUTH DEBUG] getSession block finished. Setting loading to false and clearing timeout.");
        setLoading(false);
      }
      clearTimeout(timeoutId);
    }).catch((e) => {
      if (!mounted) return;
      clearTimeout(timeoutId);
      console.error("[AUTH] Failed to get session:", e);
      if (IS_DEV) {
        const stored = localStorage.getItem("nalara_mock_profile");
        let mockP: UserProfile;
        if (stored) {
          try {
            mockP = JSON.parse(stored);
          } catch {
            mockP = DEFAULT_MOCK_PROFILE;
          }
        } else {
          mockP = DEFAULT_MOCK_PROFILE;
          localStorage.setItem("nalara_mock_profile", JSON.stringify(DEFAULT_MOCK_PROFILE));
        }
        setProfile(mockP);
      }
      if (mounted) setLoading(false);
    });

    console.log("[AUTH DEBUG] Subscribing to onAuthStateChange...");
    const { data: sub } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return;

      console.log("[AUTH DEBUG] onAuthStateChange event fired:", event, "New session user:", newSession?.user?.email);
      const prevSession = sessionRef.current;
      const prevProfile = profileRef.current;

      if (newSession?.user?.id === prevSession?.user?.id && prevProfile && event !== "USER_UPDATED") {
        console.log("[AUTH DEBUG] Session ID and Profile ID match. Skipping profile refetch.");
        setSession(newSession);
        return;
      }

      setSession(newSession);

      if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        if (newSession?.user) {
          const hasProfile = prevProfile && prevProfile.id === newSession.user.id;
          console.log("[AUTH DEBUG] SIGNED_IN/USER_UPDATED triggered. Has profile cached:", hasProfile);
          if (!hasProfile && mounted) {
            console.log("[AUTH DEBUG] Setting loading to true for profile fetch...");
            setLoading(true);
          }

          try {
            console.log("[AUTH DEBUG] Calling fetchProfile from onAuthStateChange...");
            const p = await fetchProfile(newSession.user.id);
            if (mounted) {
              setProfile(p);
              setLoading(false);
              console.log("[AUTH DEBUG] Profile successfully set from onAuthStateChange:", p ? "Valid" : "Null");
            }
          } catch (e) {
            console.error("Failed to load profile on auth change:", e);
            if (mounted) setLoading(false);
          }
        }
      } else if (event === "SIGNED_OUT") {
        if (mounted) {
          if (IS_DEV) {
            const stored = localStorage.getItem("nalara_mock_profile");
            let mockP: UserProfile;
            if (stored) {
              try {
                mockP = JSON.parse(stored);
              } catch {
                mockP = DEFAULT_MOCK_PROFILE;
              }
            } else {
              mockP = DEFAULT_MOCK_PROFILE;
              localStorage.setItem("nalara_mock_profile", JSON.stringify(DEFAULT_MOCK_PROFILE));
            }
            setProfile(mockP);
          } else {
            setProfile(null);
          }
          setLoading(false);
        }
      }
    });

    return () => {
      mounted = false;
      clearTimeout(timeoutId);
      sub.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase]);

  const signInWithGoogle = async (redirectTo?: string) => {
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    if (redirectTo) callbackUrl.searchParams.set("next", redirectTo);
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: callbackUrl.toString(),
      },
    });
  };

  const signInWithEmail = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message || null };
  };

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    return { error: error?.message || null };
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset`,
    });
    return { error: error?.message || null };
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  const updateProfile = async (patch: Partial<LegacyMetadata>) => {
    const dbPatch = legacyMetadataToDbPatch(patch);
    if (Object.keys(dbPatch).length === 0) return;

    if (!session?.user) {
      if (IS_DEV && profile) {
        const updatedProfile = {
          ...profile,
          ...dbPatch,
        } as UserProfile;
        setProfile(updatedProfile);
        localStorage.setItem("nalara_mock_profile", JSON.stringify(updatedProfile));
      }
      return;
    }

    console.log("[UPDATEPROFILE] Attempting to update with:", dbPatch, "for user:", session.user.id);
    const { data, error, status } = await supabase
      .from("profiles")
      .update(dbPatch)
      .eq("id", session.user.id)
      .select()
      .single();

    if (error) {
      console.error("[UPDATEPROFILE ERROR]", {
        message: error.message,
        code: error.code,
        status: status,
        details: error.details,
        hint: error.hint,
      });
      return;
    }
    console.log("[UPDATEPROFILE SUCCESS] Updated profile:", data);
    setProfile(data as UserProfile);
  };

  const user = sessionToAppUser(session, profile);
  const metadata = profileToLegacyMetadata(profile);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        metadata,
        loading,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resetPassword,
        logout,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
