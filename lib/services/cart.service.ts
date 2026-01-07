import { createBrowserClient } from '@supabase/ssr'

export interface CartItem {
  id: string;
  ebook_id: string;
  title: string;
  author: string;
  cover_url: string;
  price: number;
  subscription_price: number;
  purchase_type: "buy" | "subscription";
  quantity: number;
}

export class CartService {
  // Sync localStorage cart to Supabase when user logs in
  static async syncCartToSupabase(userId: string) {
    const cart = localStorage.getItem("cart");
    if (!cart) return;

    const cartItems: CartItem[] = JSON.parse(cart);
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Clear existing cart in Supabase
    await supabase.from("cart").delete().eq("user_id", userId);

    // Insert cart items to Supabase
    for (const item of cartItems) {
      const { error } = await supabase.from("cart").insert({
        user_id: userId,
        ebook_id: item.ebook_id,
        quantity: item.quantity,
        purchase_type: item.purchase_type,
      });

      if (error) {
        console.error("Error syncing cart item:", error);
      }
    }

    // Clear localStorage
    localStorage.removeItem("cart");
  }

  // Get cart items (combine localStorage for guest, Supabase for logged in)
  static async getCart(userId?: string): Promise<CartItem[]> {
    if (userId) {
      // Get from Supabase
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
      const { data, error } = await supabase
        .from("cart")
        .select(
          `
          *,
          ebooks (
            id,
            title,
            author,
            price,
            subscription_price,
            cover_url
          )
        `
        )
        .eq("user_id", userId);

      if (error) {
        console.error("Error fetching cart from Supabase:", error);
        return [];
      }

      return data.map((item: any) => ({
        id: item.id,
        ebook_id: item.ebook_id,
        title: item.ebooks.title,
        author: item.ebooks.author,
        cover_url: item.ebooks.cover_url,
        price: item.ebooks.price,
        subscription_price: item.ebooks.subscription_price,
        purchase_type: item.purchase_type,
        quantity: item.quantity,
      }));
    } else {
      // Get from localStorage
      const cart = localStorage.getItem("cart");
      return cart ? JSON.parse(cart) : [];
    }
  }

  // Clear cart
  static async clearCart(userId?: string) {
    if (userId) {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
      await supabase.from("cart").delete().eq("user_id", userId);
    } else {
      localStorage.removeItem("cart");
    }
  }
}
