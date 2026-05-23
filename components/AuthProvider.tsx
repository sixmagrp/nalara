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

  signInWithGoogle: () => Promise<void>;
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
  signInWithGoogle: async () => {},
  signInWithEmail: async () => ({ error: null }),
  signUpWithEmail: async () => ({ error: null }),
  resetPassword: async () => ({ error: null }),
  logout: async () => {},
  updateProfile: async () => {},
  refreshProfile: async () => {},
});

export const useAuth = () => useContext(AuthContext);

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

  React.useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  React.useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const fetchProfile = useCallback(
    async (userId: string) => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      // Handle RLS policy errors gracefully
      if (error && error.message?.includes("policy")) {
        console.warn("Profile RLS policy issue - user can still access app", error.message);
        // Return null, don't block app. User context will work with just session data.
        return null;
      }

      // Auto-create missing profile if trigger failed or user was migrated
      if (error && error.code === 'PGRST116') {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const insertData = {
            id: user.id,
            email: user.email,
            display_name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || "Scholar",
            photo_url: user.user_metadata?.avatar_url || null
          };
          // Insert may fail with duplicate key if trigger fired late — that's OK
          await supabase.from('profiles').insert(insertData);
          // Always retry the SELECT regardless of insert result
          const { data: newData, error: newError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();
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

    // Add 8 second timeout to prevent infinite loading (reduced from 10s to speed up perception)
    timeoutId = setTimeout(() => {
      if (mounted) {
        console.warn("Auth loading timeout after 8s — setting loading to false");
        setLoading(false);
      }
    }, 8000);

    // Initial session fetch (runs once on mount because `supabase` is now stable)
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      
      const currentSession = data.session;
      setSession(currentSession);

      if (currentSession?.user) {
        try {
          // Check if profile was already set by listener to avoid duplicate fetch
          if (!profileRef.current || profileRef.current.id !== currentSession.user.id) {
            const p = await fetchProfile(currentSession.user.id);
            if (mounted) setProfile(p);
          }
        } catch (e) {
          console.error("[AUTH] Failed to load profile on init:", e);
        }
      }

      if (mounted) setLoading(false);
      clearTimeout(timeoutId);
    }).catch((e) => {
      if (!mounted) return;
      clearTimeout(timeoutId);
      console.error("[AUTH] Failed to get session:", e);
      if (mounted) setLoading(false);
    });

    // Subscribe to auth changes (sign-in / sign-out / token refresh)
    const { data: sub } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return;

      const prevSession = sessionRef.current;
      const prevProfile = profileRef.current;

      // If the session user ID has not changed and we already have a profile, skip refetching
      if (newSession?.user?.id === prevSession?.user?.id && prevProfile && event !== "USER_UPDATED") {
        setSession(newSession);
        return;
      }

      setSession(newSession);

      if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        if (newSession?.user) {
          // If we already have the profile for this user, do not trigger loading UI
          const hasProfile = prevProfile && prevProfile.id === newSession.user.id;
          if (!hasProfile && mounted) setLoading(true);

          try {
            const p = await fetchProfile(newSession.user.id);
            if (mounted) {
              setProfile(p);
              setLoading(false);
            }
          } catch (e) {
            console.error("Failed to load profile on auth change:", e);
            if (mounted) setLoading(false);
          }
        }
      } else if (event === "SIGNED_OUT") {
        if (mounted) {
          setProfile(null);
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

  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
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
    if (!session?.user) return;
    const dbPatch = legacyMetadataToDbPatch(patch);
    if (Object.keys(dbPatch).length === 0) return;

    const { data, error } = await supabase
      .from("profiles")
      .update(dbPatch)
      .eq("id", session.user.id)
      .select()
      .single();

    if (error) {
      console.error("updateProfile failed:", error.message);
      return;
    }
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
