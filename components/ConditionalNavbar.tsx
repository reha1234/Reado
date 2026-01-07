"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import type { User } from "@supabase/supabase-js";

interface ConditionalNavbarProps {
  initialUser?: User | null;
}

export default function ConditionalNavbar({ initialUser }: ConditionalNavbarProps) {
  const pathname = usePathname();
  
  // Hide navbar on auth pages
  if (pathname?.startsWith('/auth')) {
    return null;
  }
  
  return <Navbar initialUser={initialUser} />;
}


