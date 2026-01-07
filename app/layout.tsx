// app/layout.tsx
import "./globals.css"; // Import CSS first to ensure it loads before any components
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "./providers";
import ConditionalNavbar from "@/components/ConditionalNavbar";
import { createClient } from "@/lib/supabase/server";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Reado - Tumbuh Bersama Bacaan",
  description: "Platform membaca online terbaik",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Fetch server-side auth state to pass to navbar
  // This prevents hydration mismatch and ensures correct initial render
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        {/* Blocking inline script to apply theme class before React hydration - prevents FOUC */}
        {/* This runs immediately when HTML parser encounters it, before React hydration starts */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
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
              })();
            `,
          }}
        />
        <Providers>
          <ConditionalNavbar initialUser={user} />
          {children}
        </Providers>
        {/* Global icon fix script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                function fixIcons() {
                  document.querySelectorAll('svg').forEach(svg => {
                    if (!svg.hasAttribute('width') && !svg.hasAttribute('height')) {
                      const computedStyle = window.getComputedStyle(svg);
                      if (computedStyle.width === 'auto' || computedStyle.height === 'auto') {
                        svg.style.width = '1em';
                        svg.style.height = '1em';
                      }
                    }
                    svg.style.transform = 'scale(1)';
                    svg.classList.add('icon-fixed');
                  });
                }
                fixIcons();
                document.addEventListener('DOMContentLoaded', fixIcons);
                if (document.readyState === 'loading') {
                  document.addEventListener('DOMContentLoaded', fixIcons);
                } else {
                  fixIcons();
                }
              })();
            `,
          }}
        />
      </body>
    </html>
  );
}
