import { NextRequest, NextResponse } from "next/server";
import { createTransaction } from "@/lib/midtrans";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

    // Verify user is authenticated
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get request body
    const body = await request.json();
    const {
      items,
      customerDetails,
      userId,
      paymentMethod,
      selectedBank,
      selectedEWallet,
    } = body;

    // Validate items
    if (!items || items.length === 0) {
      return NextResponse.json({ error: "No items provided" }, { status: 400 });
    }

    // Calculate total amount
    const grossAmount = items.reduce(
      (sum: number, item: any) => sum + item.price * item.quantity,
      0
    );
    const adminFee = 5000; // Biaya admin
    const totalAmount = grossAmount + adminFee;

    // Generate unique order ID
    const orderId = `ORD-${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 8)
      .toUpperCase()}`;

    // Prepare item details for Midtrans (include admin fee)
    const itemDetails = [
      ...items.map((item: any) => ({
        id: item.id,
        price: item.price,
        quantity: item.quantity,
        name: `${item.name} (${
          item.purchase_type === "buy" ? "Beli Selamanya" : "Langganan Bulanan"
        })`,
      })),
      {
        id: "ADMIN_FEE",
        price: adminFee,
        quantity: 1,
        name: "Biaya Admin Platform",
      },
    ];

    // Map payment method to Midtrans payment type
    const getPaymentType = () => {
      if (paymentMethod === "bank_transfer" && selectedBank) {
        switch (selectedBank) {
          case "BCA":
            return "bank_transfer.bca";
          case "Mandiri":
            return "echannel";
          case "BRI":
            return "bank_transfer.bri";
          case "BNI":
            return "bank_transfer.bni";
          default:
            return "bank_transfer";
        }
      }
      if (paymentMethod === "e-wallet" && selectedEWallet) {
        switch (selectedEWallet) {
          case "GoPay":
            return "gopay";
          case "OVO":
            return "ovo";
          case "DANA":
            return "dana";
          case "ShopeePay":
            return "shopeepay";
          default:
            return "gopay";
        }
      }
      if (paymentMethod === "credit_card") return "credit_card";
      if (paymentMethod === "qris") return "qris";
      return undefined;
    };

    // Create transaction in Midtrans
    const midtransResponse = await createTransaction({
      orderId,
      grossAmount: totalAmount,
      customerDetails: {
        firstName:
          customerDetails.name ||
          session.user.user_metadata?.full_name ||
          "Customer",
        email: customerDetails.email || session.user.email || "",
        phone: customerDetails.phone,
      },
      itemDetails,
    });

    // Save transaction to database (purchases table)
    const { data: purchase, error: purchaseError } = await supabase
      .from("purchases")
      .insert({
        user_id: session.user.id,
        order_number: orderId,
        total: totalAmount,
        payment_status: "pending",
        payment_method: paymentMethod,
        midtrans_token: midtransResponse.token,
        customer_name: customerDetails.name,
        customer_email: customerDetails.email,
        customer_phone: customerDetails.phone,
      })
      .select()
      .single();

    if (purchaseError) {
      console.error("Error saving purchase:", purchaseError);
      return NextResponse.json(
        { error: "Failed to save transaction" },
        { status: 500 }
      );
    }

    // Save purchase items
    const purchaseItems = items.map((item: any) => ({
      purchase_id: purchase.id,
      ebook_id: item.id,
      price: item.price,
      quantity: item.quantity,
      purchase_type: item.purchase_type || "buy",
      subtotal: item.price * item.quantity,
    }));

    const { error: itemsError } = await supabase
      .from("purchase_items")
      .insert(purchaseItems);

    if (itemsError) {
      console.error("Error saving purchase items:", itemsError);
      return NextResponse.json(
        { error: "Failed to save purchase items" },
        { status: 500 }
      );
    }

    // Clear user's cart after successful purchase creation
    const { error: clearCartError } = await supabase
      .from("cart")
      .delete()
      .eq("user_id", session.user.id);

    if (clearCartError) {
      console.error("Error clearing cart:", clearCartError);
      // Don't return error here, just log it
    }

    // Return Midtrans token and redirect URL
    return NextResponse.json({
      success: true,
      token: midtransResponse.token,
      redirect_url: midtransResponse.redirect_url,
      order_id: orderId,
      purchase_id: purchase.id,
    });
  } catch (error: any) {
    console.error("Payment creation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create payment" },
      { status: 500 }
    );
  }
}

// Database schema needed:
/*
-- Purchases table
CREATE TABLE purchases (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  payment_status VARCHAR(20) DEFAULT 'pending',
  payment_method VARCHAR(50),
  midtrans_token TEXT,
  customer_name VARCHAR(100),
  customer_email VARCHAR(100),
  customer_phone VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Purchase items table
CREATE TABLE purchase_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  purchase_id UUID REFERENCES purchases(id) ON DELETE CASCADE,
  ebook_id UUID REFERENCES ebooks(id),
  price DECIMAL(10,2) NOT NULL,
  quantity INTEGER DEFAULT 1,
  purchase_type VARCHAR(20) DEFAULT 'buy',
  subtotal DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User ebooks table (for granting access)
CREATE TABLE user_ebooks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  ebook_id UUID REFERENCES ebooks(id) NOT NULL,
  purchase_id UUID REFERENCES purchases(id),
  purchase_type VARCHAR(20) DEFAULT 'buy',
  access_expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, ebook_id)
);
*/
