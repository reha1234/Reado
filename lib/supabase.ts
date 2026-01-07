// lib/supabase.ts - VERSION DIPERBAIKI
// Use createBrowserClient from @supabase/ssr for cookie-based auth (consistent with AuthContext)
import { createBrowserClient } from '@supabase/ssr'

// Note: This creates a new client instance each time it's called
// For better performance, consider using a singleton pattern with createBrowserClient
// But ensure it uses cookies, not localStorage
export const createClient = () => createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// Export a default instance for backward compatibility
// WARNING: This creates a new instance - prefer using createClient() in components
export const supabase = createClient()

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string | null;
          avatar_url: string | null;
          role: 'admin' | 'customer' | 'author';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name?: string | null;
          avatar_url?: string | null;
          role?: 'admin' | 'customer' | 'author';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string | null;
          avatar_url?: string | null;
          role?: 'admin' | 'customer' | 'author';
          created_at?: string;
          updated_at?: string;
        };
      };
      ebooks: {
        Row: {
          id: string;
          title: string;
          author: string;
          description: string;
          cover_url: string;
          price: number;
          subscription_price: number;
          category: string;
          tags: string[];
          published: boolean;
          author_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          author: string;
          description: string;
          cover_url: string;
          price: number;
          subscription_price: number;
          category: string;
          tags?: string[];
          published?: boolean;
          author_id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          author?: string;
          description?: string;
          cover_url?: string;
          price?: number;
          subscription_price?: number;
          category?: string;
          tags?: string[];
          published?: boolean;
          author_id?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      purchases: {
        Row: {
          id: string;
          user_id: string;
          ebook_id: string;
          purchase_type: 'buy' | 'subscription';
          price: number;
          created_at: string;
          expires_at?: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          ebook_id: string;
          purchase_type: 'buy' | 'subscription';
          price: number;
          created_at?: string;
          expires_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          ebook_id?: string;
          purchase_type?: 'buy' | 'subscription';
          price?: number;
          created_at?: string;
          expires_at?: string;
        };
      };
    };
  };
}
