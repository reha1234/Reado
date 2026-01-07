import { NextRequest, NextResponse } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value;
          },
          set(name: string, value: string, options: CookieOptions) {
            try {
              cookieStore.set({ name, value, ...options });
            } catch (error) {
              // Cookie store mungkin read-only
            }
          },
          remove(name: string, options: CookieOptions) {
            try {
              cookieStore.set({ name, value: "", ...options });
            } catch (error) {
              // Cookie store mungkin read-only
            }
          },
        },
      }
    );

    // Get current user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "User not authenticated" },
        { status: 401 }
      );
    }

      // Define ebook data first - only include fields that exist in database
      // Removed: published, author_id (don't exist in database)
      const ebookData = [
        {
          title: "Atomic Habits",
          author: "James Clear",
          publisher: "Gramedia Pustaka Utama",
          price: 89000,
          subscription_price: 8900,
          cover_url: "bg-gradient-to-br from-blue-400 to-blue-600",
          description: "Buku tentang bagaimana membangun kebiasaan baik dan menghilangkan kebiasaan buruk dengan metode yang terbukti secara ilmiah.",
          category: "Pengembangan Diri",
          tags: ["Kebiasaan", "Produktivitas", "Mindset"],
        },
        {
          title: "Filosofi Teras",
          author: "Henry Manampiring",
          publisher: "Penerbit Buku Kompas",
          price: 79000,
          subscription_price: 7900,
          cover_url: "bg-gradient-to-br from-emerald-400 to-teal-600",
          description: "Filsafat Stoikisme untuk kehidupan modern.",
          category: "Filsafat",
          tags: ["Stoikisme", "Filsafat", "Pengembangan Diri"],
        },
        {
          title: "The Psychology of Money",
          author: "Morgan Housel",
          publisher: "Penerbit Bhuana Ilmu Populer",
          price: 95000,
          subscription_price: 9500,
          cover_url: "bg-gradient-to-br from-purple-400 to-pink-600",
          description: "Pelajaran penting tentang uang, investasi, dan pengambilan keputusan keuangan.",
          category: "Keuangan",
          tags: ["Uang", "Kekayaan", "Perilaku"],
        },
      ];

    // Map ebooks by title - will be populated after fetching/creating
    const ebookMap: Record<string, any> = {};

    // Try to find existing ebooks first (case-insensitive search)
    for (const ebookDataItem of ebookData) {
      const { data: existingEbooks, error: searchError } = await supabase
        .from("ebooks")
        .select("id, title, price, subscription_price")
        .ilike("title", ebookDataItem.title)
        .limit(1);

      if (!searchError && existingEbooks && existingEbooks.length > 0) {
        ebookMap[ebookDataItem.title] = existingEbooks[0];
      }
    }

    // Create ebooks if they don't exist
    for (const ebook of ebookData) {
      if (!ebookMap[ebook.title]) {
        // Insert ebook - only use fields that exist in database schema
        // Note: author_id, published, and publisher might not exist, so we exclude them
        const ebookInsert: any = {
          title: ebook.title,
          author: ebook.author,
          price: ebook.price,
          subscription_price: ebook.subscription_price,
          cover_url: ebook.cover_url,
          description: ebook.description,
        };
        
        // Only add optional fields if they exist
        if (ebook.category) ebookInsert.category = ebook.category;
        if (ebook.tags && Array.isArray(ebook.tags)) {
          ebookInsert.tags = ebook.tags;
        }
        if (ebook.publisher) {
          ebookInsert.publisher = ebook.publisher;
        }
        
        const { data: newEbook, error: insertError } = await supabase
          .from("ebooks")
          .insert(ebookInsert)
          .select()
          .single();

        if (insertError) {
          console.error(`Error creating ebook ${ebook.title}:`, insertError);
          // Try to find again in case it was created by another process
          const { data: foundEbook } = await supabase
            .from("ebooks")
            .select("id, title, price, subscription_price")
            .ilike("title", ebook.title)
            .limit(1)
            .single();
          
          if (foundEbook) {
            ebookMap[ebook.title] = foundEbook;
          } else {
            return NextResponse.json(
              { error: `Failed to create or find ebook: ${ebook.title}. Error: ${insertError.message}` },
              { status: 500 }
            );
          }
        } else if (newEbook) {
          ebookMap[ebook.title] = newEbook;
        }
      }
    }

    // Get final ebook IDs
    const atomicHabitsId = ebookMap["Atomic Habits"]?.id;
    const filosofiTerasId = ebookMap["Filosofi Teras"]?.id;
    const psychologyMoneyId = ebookMap["The Psychology of Money"]?.id;

    if (!atomicHabitsId || !filosofiTerasId || !psychologyMoneyId) {
      console.error("Ebook map:", ebookMap);
      return NextResponse.json(
        { 
          error: "Failed to get ebook IDs",
          details: {
            atomicHabits: !!atomicHabitsId,
            filosofiTeras: !!filosofiTerasId,
            psychologyMoney: !!psychologyMoneyId,
            ebookMap
          }
        },
        { status: 500 }
      );
    }

    // Calculate total
    const total =
      ebookMap["Atomic Habits"].price +
      ebookMap["Filosofi Teras"].subscription_price +
      ebookMap["The Psychology of Money"].price;

    // Create purchase
    const orderNumber = "A12026010413453362EirNJUB3ID";
    const purchaseDate = new Date("2024-01-26T10:41:34.533Z"); // Set specific date for consistency
    
    const { data: purchase, error: purchaseError } = await supabase
      .from("purchases")
      .insert({
        user_id: user.id,
        order_number: orderNumber,
        total: total,
        payment_status: "completed", // PAID = completed in database
        payment_method: "bank_transfer",
        created_at: purchaseDate.toISOString(),
      })
      .select()
      .single();

    if (purchaseError) {
      // Check if purchase already exists
      if (purchaseError.code === "23505") {
        // Unique constraint violation - purchase already exists
        const { data: existingPurchase } = await supabase
          .from("purchases")
          .select("*")
          .eq("order_number", orderNumber)
          .single();

        if (existingPurchase) {
          // Delete existing purchase and recreate
          await supabase
            .from("purchase_items")
            .delete()
            .eq("purchase_id", existingPurchase.id);
          await supabase
            .from("user_ebooks")
            .delete()
            .eq("user_id", user.id)
            .in("ebook_id", [
              atomicHabitsId,
              filosofiTerasId,
              psychologyMoneyId,
            ]);
          await supabase.from("purchases").delete().eq("id", existingPurchase.id);
        }
      } else {
        console.error("Error creating purchase:", purchaseError);
        return NextResponse.json(
          { error: "Failed to create purchase" },
          { status: 500 }
        );
      }
    }

    // Recreate purchase if it was deleted
    let finalPurchase = purchase;
    if (!finalPurchase) {
      const purchaseDate = new Date("2024-01-26T10:41:34.533Z");
      const { data: newPurchase, error: newPurchaseError } = await supabase
        .from("purchases")
        .insert({
          user_id: user.id,
          order_number: orderNumber,
          total: total,
          payment_status: "completed",
          payment_method: "bank_transfer",
          created_at: purchaseDate.toISOString(),
        })
        .select()
        .single();

      if (newPurchaseError) {
        console.error("Error recreating purchase:", newPurchaseError);
        return NextResponse.json(
          { error: "Failed to recreate purchase" },
          { status: 500 }
        );
      }
      finalPurchase = newPurchase;
    }

    // Create purchase items
    const purchaseItems = [
      {
        purchase_id: finalPurchase.id,
        ebook_id: atomicHabitsId,
        price: ebookMap["Atomic Habits"].price,
        quantity: 1,
        purchase_type: "buy",
        subtotal: ebookMap["Atomic Habits"].price,
      },
      {
        purchase_id: finalPurchase.id,
        ebook_id: filosofiTerasId,
        price: ebookMap["Filosofi Teras"].subscription_price,
        quantity: 1,
        purchase_type: "subscription",
        subtotal: ebookMap["Filosofi Teras"].subscription_price,
      },
      {
        purchase_id: finalPurchase.id,
        ebook_id: psychologyMoneyId,
        price: ebookMap["The Psychology of Money"].price,
        quantity: 1,
        purchase_type: "buy",
        subtotal: ebookMap["The Psychology of Money"].price,
      },
    ];

    const { error: itemsError } = await supabase
      .from("purchase_items")
      .insert(purchaseItems);

    if (itemsError) {
      console.error("Error creating purchase items:", itemsError);
      return NextResponse.json(
        { error: "Failed to create purchase items" },
        { status: 500 }
      );
    }

    // Create user_ebooks (grant access)
    const userEbooks = [
      {
        user_id: user.id,
        ebook_id: atomicHabitsId,
        purchase_id: finalPurchase.id,
        purchase_type: "buy",
        granted_at: new Date().toISOString(),
      },
      {
        user_id: user.id,
        ebook_id: filosofiTerasId,
        purchase_id: finalPurchase.id,
        purchase_type: "subscription",
        access_expires_at: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000
        ).toISOString(), // 30 days from now
        granted_at: new Date().toISOString(),
      },
      {
        user_id: user.id,
        ebook_id: psychologyMoneyId,
        purchase_id: finalPurchase.id,
        purchase_type: "buy",
        granted_at: new Date().toISOString(),
      },
    ];

    // Remove existing user_ebooks first to avoid duplicates
    await supabase
      .from("user_ebooks")
      .delete()
      .eq("user_id", user.id)
      .in("ebook_id", [atomicHabitsId, filosofiTerasId, psychologyMoneyId]);

    const { error: userEbooksError } = await supabase
      .from("user_ebooks")
      .insert(userEbooks);

    if (userEbooksError) {
      console.error("Error creating user ebooks:", userEbooksError);
      return NextResponse.json(
        { error: "Failed to create user ebooks" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Mock data created successfully",
      data: {
        purchase: finalPurchase,
        ebooks: {
          "Atomic Habits": atomicHabitsId,
          "Filosofi Teras": filosofiTerasId,
          "The Psychology of Money": psychologyMoneyId,
        },
        total: total,
      },
    });
  } catch (error: any) {
    console.error("Error seeding mock data:", error);
    return NextResponse.json(
      { error: error.message || "Failed to seed mock data" },
      { status: 500 }
    );
  }
}

