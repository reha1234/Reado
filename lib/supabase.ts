// lib/supabase.ts - VERSION DIPERBAIKI
import { getSupabaseClient } from './supabase/singleton'

export const supabase = getSupabaseClient()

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
