import { NextRequest, NextResponse } from "next/server";
import { createTransaction } from "@/lib/midtrans";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    // Get request body
    const body = await request.json();
    const {
      items,
      customerDetails,
      paymentMethod,
      selectedBank,
      selectedEWallet,
      isGuest,
      userId,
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
        firstName: customerDetails.name || "Customer",
        email: customerDetails.email || "",
        phone: customerDetails.phone || "",
      },
      itemDetails,
    });

    // Save to database (for both logged in users and guests)
    try {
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

      // For guests, use a temporary user_id or null (depending on your schema)
      // If your schema requires user_id, you might need to create a guest user or use a special identifier
      const finalUserId = userId || null; // For guests, you might want to use a guest identifier

      // Save transaction to database (purchases table)
      // Note: If your schema requires user_id, you may need to adjust this
      const purchaseData: any = {
        order_number: orderId,
        total: totalAmount,
        payment_status: "pending",
        payment_method: paymentMethod,
        midtrans_token: midtransResponse.token,
        customer_name: customerDetails.name,
        customer_email: customerDetails.email,
        customer_phone: customerDetails.phone,
      };

      // Only add user_id if user is logged in
      if (userId) {
        purchaseData.user_id = userId;
      }

      const { data: purchase, error: purchaseError } = await supabase
        .from("purchases")
        .insert(purchaseData)
        .select()
        .single();

      if (!purchaseError && purchase) {
        // Save purchase items
        const purchaseItems = items.map((item: any) => ({
          purchase_id: purchase.id,
          ebook_id: item.id,
          price: item.price,
          quantity: item.quantity,
          purchase_type: item.purchase_type || "buy",
          subtotal: item.price * item.quantity,
        }));

        await supabase.from("purchase_items").insert(purchaseItems);

        // Clear user's cart if logged in
        if (userId) {
          await supabase.from("cart").delete().eq("user_id", userId);
        }
      } else if (purchaseError) {
        // Log error but don't fail payment creation
        console.error("Database error (non-critical):", purchaseError);
      }
    } catch (dbError) {
      // Log but don't fail the payment creation
      console.error("Database error (non-critical):", dbError);
    }

    // Return Midtrans token and redirect URL
    return NextResponse.json({
      success: true,
      token: midtransResponse.token,
      redirect_url: midtransResponse.redirect_url,
      order_id: orderId,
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
