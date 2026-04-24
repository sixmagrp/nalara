"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  updateProfile,
  ConfirmationResult
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-utils';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, name: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  setupPhoneAuth: (phoneNumber: string, containerId: string) => Promise<ConfirmationResult>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signInWithGoogle: async () => {},
  signInWithEmail: async () => {},
  signUpWithEmail: async () => {},
  resetPassword: async () => {},
  setupPhoneAuth: async () => ({} as ConfirmationResult),
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        // Ensure user profile exists in Firestore
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const userSnap = await getDoc(userRef);
          
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              email: currentUser.email,
              displayName: currentUser.displayName || currentUser.email?.split('@')[0] || 'User',
              photoURL: currentUser.photoURL,
              createdAt: serverTimestamp(),
              mastery: 0,
              learningPathProgress: 0,
              streakCount: 0,
              lastActivityDate: serverTimestamp(),
              dailyQuestionsDone: 0,
              totalQuestionsDone: 0,
              accuracy: 0,
              domainProficiency: {},
              inventory: { streakFreezes: 0, unlockedThemes: ["default"] }
            });
          } else {
            // Update photo / displayName if changed — use merge to avoid overwriting other fields
            // Wrapped separately so failure here doesn't break auth flow
            try {
              await setDoc(userRef, {
                photoURL: currentUser.photoURL,
                displayName: currentUser.displayName || currentUser.email?.split('@')[0] || 'User',
              }, { merge: true });
            } catch (updateError) {
              // Non-critical — profile sync failed but user is still authenticated
              console.warn('Profile sync update skipped:', updateError);
            }
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${currentUser.uid}`);
        }
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const createUserProfile = async (currentUser: User, name?: string) => {
    try {
      const userRef = doc(db, 'users', currentUser.uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        await setDoc(userRef, {
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: name || currentUser.displayName || currentUser.email?.split('@')[0] || 'User',
          photoURL: currentUser.photoURL,
          createdAt: serverTimestamp(),
          mastery: 0,
          learningPathProgress: 0,
          streakCount: 0,
          lastActivityDate: serverTimestamp(),
          dailyQuestionsDone: 0,
          totalQuestionsDone: 0,
          accuracy: 0,
          domainProficiency: {},
          inventory: { streakFreezes: 0, unlockedThemes: ["default"] }
        });
      } else if (currentUser.photoURL || name) {
        // Update profile details if they changed or are provided
        const updates: any = {};
        if (currentUser.photoURL) updates.photoURL = currentUser.photoURL;
        if (name) updates.displayName = name;
        
        await setDoc(userRef, updates, { merge: true });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${currentUser.uid}`);
    }
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      // Profile create/update is handled by onAuthStateChanged
      // We call createUserProfile here only for new users as a fallback
      try {
        await createUserProfile(result.user);
      } catch (profileError) {
        // Non-critical: profile sync failed but Google auth succeeded
        console.warn('Profile sync after Google sign-in failed:', profileError);
      }
    } catch (error: any) {
      // Only re-throw actual auth errors (not Firestore errors)
      if (error?.code?.startsWith('auth/')) {
        console.error("Error signing in with Google", error);
        throw error;
      }
      console.warn('Non-auth error during Google sign-in flow:', error);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error("Error signing in with Email", error);
      throw error;
    }
  };

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: name });
      await createUserProfile(result.user, name);
    } catch (error) {
      console.error("Error signing up with Email", error);
      throw error;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      console.error("Error resetting password", error);
      throw error;
    }
  };

  const setupPhoneAuth = async (phoneNumber: string, containerId: string) => {
    try {
      const recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
        size: 'invisible'
      });
      return await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
    } catch (error) {
      console.error("Error setup phone auth", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out", error);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      signInWithGoogle, 
      signInWithEmail, 
      signUpWithEmail, 
      resetPassword,
      setupPhoneAuth,
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
}
