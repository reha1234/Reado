import { supabase } from './supabase';
import type { User } from '@supabase/supabase-js';

// Get current user
export async function getCurrentUser(): Promise<User | null> {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

// Get user profile from database
export async function getUserProfile(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }

  return data;
}

// Check if user is admin
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  const profile = await getUserProfile(user.id);
  return profile?.role === 'admin';
}

// Check if user is seller
export async function isSeller(): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  const profile = await getUserProfile(user.id);
  return profile?.role === 'seller' || profile?.role === 'admin';
}

// Sign out
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error('Error signing out:', error);
    throw error;
  }
}

// Update user profile
export async function updateUserProfile(userId: string, updates: {
  name?: string;
  avatar_url?: string;
}) {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }

  return data;
}

// Check if user has purchased an ebook
export async function hasPurchased(userId: string, ebookId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('purchases')
    .select('id')
    .eq('user_id', userId)
    .eq('ebook_id', ebookId)
    .eq('payment_status', 'completed')
    .maybeSingle();

  if (error) {
    console.error('Error checking purchase:', error);
    return false;
  }

  return !!data;
}

// Get user purchases
export async function getUserPurchases(userId: string) {
  const { data, error } = await supabase
    .from('purchases')
    .select(`
      *,
      ebook:ebooks(*)
    `)
    .eq('user_id', userId)
    .eq('payment_status', 'completed')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching purchases:', error);
    return [];
  }

  return data;
}

// Add to cart
export async function addToCart(userId: string, ebookId: string) {
  // Check if already in cart
  const { data: existing } = await supabase
    .from('cart')
    .select('id')
    .eq('user_id', userId)
    .eq('ebook_id', ebookId)
    .maybeSingle();

  if (existing) {
    return { error: 'Item already in cart' };
  }

  const { data, error } = await supabase
    .from('cart')
    .insert({
      user_id: userId,
      ebook_id: ebookId,
    })
    .select()
    .single();

  if (error) {
    console.error('Error adding to cart:', error);
    return { error: error.message };
  }

  return { data };
}

// Get cart items
export async function getCartItems(userId: string) {
  const { data, error } = await supabase
    .from('cart')
    .select(`
      *,
      ebook:ebooks(*)
    `)
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching cart:', error);
    return [];
  }

  return data;
}

// Remove from cart
export async function removeFromCart(userId: string, cartItemId: string) {
  const { error } = await supabase
    .from('cart')
    .delete()
    .eq('id', cartItemId)
    .eq('user_id', userId);

  if (error) {
    console.error('Error removing from cart:', error);
    throw error;
  }
}

// Clear cart
export async function clearCart(userId: string) {
  const { error } = await supabase
    .from('cart')
    .delete()
    .eq('user_id', userId);

  if (error) {
    console.error('Error clearing cart:', error);
    throw error;
  }
}

// Create purchase
export async function createPurchase(
  userId: string,
  ebookId: string,
  price: number,
  paymentMethod: string
) {
  const { data, error } = await supabase
    .from('purchases')
    .insert({
      user_id: userId,
      ebook_id: ebookId,
      price: price,
      payment_status: 'pending',
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating purchase:', error);
    throw error;
  }

  return data;
}

// Update purchase status
export async function updatePurchaseStatus(
  purchaseId: string,
  status: 'pending' | 'completed' | 'failed'
) {
  const { data, error } = await supabase
    .from('purchases')
    .update({ payment_status: status })
    .eq('id', purchaseId)
    .select()
    .single();

  if (error) {
    console.error('Error updating purchase status:', error);
    throw error;
  }

  return data;
}

// Listen to auth state changes
export function onAuthStateChange(callback: (event: string, session: any) => void) {
  return supabase.auth.onAuthStateChange(callback);
}