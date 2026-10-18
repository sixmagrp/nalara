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

// IS_DEV imported from @/lib/env — see that file for definition.

function sessionToAppUser(session: Session | null, profile: UserProfile | null): AppUser | null {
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
  const fetchingUserRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  React.useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const fetchProfile = useCallback(
    async (userId: string): Promise<UserProfile | null> => {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single();

        // Profil belum ada (trigger handle_new_user mungkin belum jalan)
        if (error?.code === "PGRST116") {
          console.warn("[AUTH] Profile not found, auto-creating...");
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) return null;

          await supabase.from("profiles").insert({
            id: user.id,
            email: user.email,
            display_name:
              user.user_metadata?.full_name ||
              user.user_metadata?.name ||
              user.email?.split("@")[0] ||
              "Scholar",
            photo_url: user.user_metadata?.avatar_url || null,
          });

          // Retry sekali setelah insert
          const { data: created } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", userId)
            .single();
          return created as UserProfile | null;
        }

        if (error) {
          console.error("[AUTH] fetchProfile error:", error.message, error.code);
          return null;
        }

        return data as UserProfile;
      } catch (err: any) {
        console.error("[AUTH] fetchProfile exception:", err.message ?? err);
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

    // Safety timeout: force loading state to false after 6 seconds to prevent permanent loading stuck on Vercel.
    // Uses a ref to avoid stale closure (loading is always true in closure).
    const stillLoadingRef = { current: true };
    const safetyTimeout = setTimeout(() => {
      if (mounted && stillLoadingRef.current) {
        console.warn("[AUTH] Safety timeout reached! Forcing loading state to false.");
        setLoading(false);
      }
    }, 6000);

    console.log("[AUTH] Initializing AuthProvider client...");

    const handleAuthEvent = async (event: string, currentSession: Session | null) => {
      if (!mounted) return;

      console.log(`[AUTH] Event: ${event}, User: ${currentSession?.user?.email ?? "none"}`);
      setSession(currentSession);

      const userId = currentSession?.user?.id;
      if (userId) {
        const prevProfile = profileRef.current;
        const isFetching = fetchingUserRef.current === userId;

        // Fetch profile only if not currently fetching, and profile is missing/changed, or it's a USER_UPDATED event
        if (event === "USER_UPDATED" || (!isFetching && (!prevProfile || prevProfile.id !== userId))) {
          console.log(`[AUTH] Fetching profile for ${userId} (event: ${event})...`);
          fetchingUserRef.current = userId;
          if (mounted && !profileRef.current) setLoading(true);

          try {
            const p = await fetchProfile(userId);
            if (mounted) {
              setProfile(p);
              stillLoadingRef.current = false;
              setLoading(false);
            }
          } catch (err) {
            console.error("[AUTH] fetchProfile failed in auth event handler:", err);
            if (mounted) { stillLoadingRef.current = false; setLoading(false); }
          } finally {
            if (fetchingUserRef.current === userId) {
              fetchingUserRef.current = null;
            }
          }
        } else {
          // Already fetching or profile already matches current session user
          if (!isFetching && mounted) {
            stillLoadingRef.current = false;
            setLoading(false);
          }
        }
      } else {
        // No session/user
        if (mounted) {
          setProfile(null);
          stillLoadingRef.current = false;
          setLoading(false);
        }
      }
    };

    // 1. Get initial session
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      console.log("[AUTH] getSession completed:", initialSession?.user?.email ?? "no session");
      handleAuthEvent("GET_SESSION", initialSession);
    }).catch((e) => {
      console.error("[AUTH] getSession error:", e);
      handleAuthEvent("GET_SESSION_ERROR", null);
    });

    // 2. Listen for auth changes
    const { data: sub } = supabase.auth.onAuthStateChange((event, sessionChanged) => {
      handleAuthEvent(event, sessionChanged);
    });

    return () => {
      mounted = false;
      clearTimeout(safetyTimeout);
      sub.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase]);

  const signInWithGoogle = async (redirectTo?: string) => {
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    if (redirectTo?.startsWith("/") && !redirectTo.startsWith("//")) {
      callbackUrl.searchParams.set("next", redirectTo);
    }
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: callbackUrl.toString(),
        skipBrowserRedirect: false,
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

    // ─────────────────────────────────────────────────────────────────────────
    if (!session?.user) {
      throw new Error("[UPDATEPROFILE] No active Supabase session. Please sign in before saving profile changes.");
    }

    const { data, error, status } = await supabase
      .from("profiles")
      .update(dbPatch)
      .eq("id", session.user.id)
      .select()
      .single();

    if (error) {
      // FIX #3: Throw error agar caller bisa catch dan handle (sebelumnya silent return).
      const msg = `[UPDATEPROFILE] Supabase error ${status}: ${error.message} (code: ${error.code})`;
      console.error(msg, { details: error.details, hint: error.hint, patch: dbPatch });
      throw new Error(msg);
    }

    console.log("[UPDATEPROFILE] ✅ Saved:", Object.keys(dbPatch).join(", "));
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
