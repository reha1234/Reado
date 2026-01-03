"use client";

import { useContext } from "react";
import { AuthContext } from "@/contexts/AuthContext";

export function useSafeAuth() {
  try {
    const context = useContext(AuthContext);
    if (context === undefined) {
      // Return default values jika context tidak tersedia
      return {
        user: null,
        session: null,
        loading: true,
        signIn: async () => ({ error: null }),
        signUp: async () => ({ error: null }),
        signInWithGoogle: async () => ({ error: null }),
        signOut: async () => {},
        resetPassword: async () => ({ error: null }),
        updateProfile: async () => ({ error: null }),
      };
    }
    return context;
  } catch (error) {
    // Fallback untuk SSR
    return {
      user: null,
      session: null,
      loading: true,
      signIn: async () => ({ error: null }),
      signUp: async () => ({ error: null }),
      signInWithGoogle: async () => ({ error: null }),
      signOut: async () => {},
      resetPassword: async () => ({ error: null }),
      updateProfile: async () => ({ error: null }),
    };
  }
}

// Helper functions yang aman
export function useSafeUserRole() {
  const { user } = useSafeAuth();
  return user?.user_metadata?.role || 'customer';
}

export function useSafeIsAdmin() {
  const role = useSafeUserRole();
  return role === 'admin';
}

export function useSafeIsCustomer() {
  const role = useSafeUserRole();
  return role === 'customer';
}