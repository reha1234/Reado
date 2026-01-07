import { NextRequest, NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

    // Verify user is authenticated
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { cartItems } = body;

    if (!cartItems || !Array.isArray(cartItems)) {
      return NextResponse.json(
        { error: "Invalid cart items" },
        { status: 400 }
      );
    }

    // Clear existing cart
    await supabase.from("cart").delete().eq("user_id", session.user.id);

    // Insert new cart items
    const cartPromises = cartItems.map((item: any) =>
      supabase.from("cart").insert({
        user_id: session.user.id,
        ebook_id: item.ebook_id,
        quantity: item.quantity,
        purchase_type: item.purchase_type,
      })
    );

    await Promise.all(cartPromises);

    return NextResponse.json({
      success: true,
      message: "Cart synced successfully",
    });
  } catch (error: any) {
    console.error("Cart sync error:", error);
    return NextResponse.json({ error: "Failed to sync cart" }, { status: 500 });
  }
}
