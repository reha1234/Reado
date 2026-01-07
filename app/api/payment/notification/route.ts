import { NextRequest, NextResponse } from "next/server";
import { verifySignature, mapTransactionStatus } from "@/lib/midtrans";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
      payment_type,
    } = body;

    // Verify signature
    const isValid = verifySignature(
      order_id,
      status_code,
      gross_amount,
      signature_key
    );

    if (!isValid) {
      console.error("Invalid signature from Midtrans");
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    // Map status
    let paymentStatus = mapTransactionStatus(transaction_status);

    // Handle fraud detection
    if (transaction_status === "capture") {
      if (fraud_status === "challenge") {
        paymentStatus = "pending"; // Wait for manual review
      } else if (fraud_status === "accept") {
        paymentStatus = "completed";
      }
    }

    // Update database
    const cookieStore = cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value;
          },
          set(name: string, value: string, options: CookieOptions) {
            cookieStore.set({
              name,
              value,
              ...options,
              sameSite: "lax",
              path: "/",
              httpOnly: true,
              secure: process.env.NODE_ENV === "production",
            });
          },
          remove(name: string, options: CookieOptions) {
            cookieStore.set({
              name,
              value: "",
              ...options,
              sameSite: "lax",
              path: "/",
              httpOnly: true,
              secure: process.env.NODE_ENV === "production",
              maxAge: 0,
            });
          },
        },
      }
    );

    const { data: purchase, error: updateError } = await supabase
      .from("purchases")
      .update({
        payment_status: paymentStatus,
        payment_type: payment_type,
        updated_at: new Date().toISOString(),
      })
      .eq("order_number", order_id)
      .select()
      .single();

    if (updateError) {
      console.error("Error updating purchase:", updateError);
      return NextResponse.json(
        { error: "Failed to update purchase" },
        { status: 500 }
      );
    }

    // If payment completed, grant access to ebooks
    if (paymentStatus === "completed") {
      // Get purchase items
      const { data: purchaseItems, error: itemsError } = await supabase
        .from("purchase_items")
        .select("*")
        .eq("purchase_id", purchase.id);

      if (itemsError) {
        console.error("Error fetching purchase items:", itemsError);
      } else if (purchaseItems) {
        // Grant access for each item
        const accessPromises = purchaseItems.map(async (item) => {
          const accessExpiresAt =
            item.purchase_type === "subscription"
              ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
              : null; // Permanent access for buy

          // Check if user already has access
          const { data: existingAccess } = await supabase
            .from("user_ebooks")
            .select("id")
            .eq("user_id", purchase.user_id)
            .eq("ebook_id", item.ebook_id)
            .single();

          if (!existingAccess) {
            // Grant new access
            const { error: accessError } = await supabase
              .from("user_ebooks")
              .insert({
                user_id: purchase.user_id,
                ebook_id: item.ebook_id,
                purchase_id: purchase.id,
                purchase_type: item.purchase_type,
                access_expires_at: accessExpiresAt,
              });

            if (accessError) {
              console.error("Error granting ebook access:", accessError);
            }
          }
        });

        await Promise.all(accessPromises);
      }

      // TODO: Send email confirmation to customer
      console.log(
        `Payment completed for order ${order_id}. Access granted to ${
          purchaseItems?.length || 0
        } ebooks.`
      );
    }

    return NextResponse.json({
      success: true,
      message: "Notification processed",
      status: paymentStatus,
    });
  } catch (error: any) {
    console.error("Payment notification error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process notification" },
      { status: 500 }
    );
  }
}
