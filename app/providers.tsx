// app/providers.tsx
"use client";

import { useLayoutEffect } from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";

// Critical: Apply theme class synchronously BEFORE React paints to prevent FOUC
// useLayoutEffect runs synchronously after DOM mutations but before browser paint
function ThemeClassEnforcer() {
  useLayoutEffect(() => {
    // Apply theme class immediately (runs before paint, prevents FOUC)
    // This is essential for client-side navigation where inline script doesn't re-run
    try {
      const savedTheme = localStorage.getItem('theme');
      const isDark = savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {
      // Fallback: default to light theme if localStorage is unavailable
      document.documentElement.classList.remove('dark');
    }
  }, []);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ThemeClassEnforcer />
      <ThemeProvider>{children}</ThemeProvider>
    </AuthProvider>
  );
}
