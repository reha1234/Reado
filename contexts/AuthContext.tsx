// contexts/AuthContext.tsx
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  Suspense,
} from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Session, User } from "@supabase/supabase-js";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
  updateProfile: (updates: { name?: string; avatar_url?: string }) => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Use createBrowserClient from @supabase/ssr to properly sync with middleware cookies
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    // Check initial auth state using getUser() for consistency with middleware
    const initializeAuth = async () => {
      try {
        console.log("🔐 AuthContext: Initializing auth state...");
        
        // First get session for session object (reads from cookies/localStorage)
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();
        
        console.log("🔐 AuthContext: Session check:", {
          hasSession: !!session,
          sessionError: sessionError?.message,
          userEmail: session?.user?.email,
        });
        
        // Then get fresh user data using getUser() (matches middleware behavior)
        // This validates the JWT and gets fresh user data from server
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        console.log("🔐 AuthContext: User check:", {
          hasUser: !!user,
          userError: userError?.message,
          userEmail: user?.email,
        });

        if (userError) {
          console.error("Auth initialization error:", userError);
          setSession(null);
          setUser(null);
        } else if (user) {
          // Use session from getSession() but user from getUser() for consistency
          setSession(session);
          setUser(user);
          console.log("✅ AuthContext: User authenticated:", user.email);
        } else {
          setSession(null);
          setUser(null);
          console.log("ℹ️ AuthContext: No user found");
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        setSession(null);
        setUser(null);
      } finally {
        setIsLoading(false);
        console.log("🔐 AuthContext: Initialization complete, isLoading:", false);
      }
    };

    initializeAuth();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("🔄 AuthContext: Auth state changed:", {
        event,
        hasSession: !!session,
        userEmail: session?.user?.email,
      });
      
      // When auth state changes, also refresh user data
      if (session) {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();
        
        if (!error && user) {
          console.log("✅ AuthContext: User updated:", user.email);
          setSession(session);
          setUser(user);
        } else {
          console.log("❌ AuthContext: Error getting user:", error?.message);
          setSession(null);
          setUser(null);
        }
      } else {
        console.log("ℹ️ AuthContext: Session cleared");
        setSession(null);
        setUser(null);
      }
      
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  const updateProfile = async (updates: { name?: string; avatar_url?: string }) => {
    if (!user) {
      return { error: { message: "User not authenticated" } };
    }

    try {
      // Update user metadata in Supabase Auth
      const { data, error } = await supabase.auth.updateUser({
        data: {
          name: updates.name,
          avatar_url: updates.avatar_url,
        },
      });

      if (error) {
        return { error };
      }

      // Update local user state
      if (data.user) {
        setUser(data.user);
      }

      return { error: null };
    } catch (error: any) {
      return { error };
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, isLoading, signOut, updateProfile }}>
      <Suspense fallback={<div>Loading authentication...</div>}>
        {children}
      </Suspense>
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// Helper hooks
export const useIsAdmin = () => {
  const { user } = useAuth();
  return user?.user_metadata?.role === "admin";
};

export const useIsCustomer = () => {
  const { user } = useAuth();
  return !user || user?.user_metadata?.role === "customer";
};
