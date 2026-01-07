"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "@/contexts/ThemeContext";

export default function PaymentFinishPage() {
  const { darkMode } = useTheme();
  const [loading, setLoading] = useState(true);
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");

  useEffect(() => {
    if (orderId) {
      // Try to get order details from localStorage (for guest checkout)
      const guestOrder = localStorage.getItem(`order_${orderId}`);
      if (guestOrder) {
        try {
          setOrderDetails(JSON.parse(guestOrder));
        } catch (error) {
          console.error("Error parsing guest order:", error);
        }
      }
      // For demo, we'll show a simple success message
      setOrderDetails({
        order_number: orderId,
        total: 0,
        payment_status: "completed",
        created_at: new Date().toISOString(),
      });
    } else {
      router.push("/");
    }
    setLoading(false);
  }, [orderId, router]);

  if (loading) {
    return (
      <div className={`min-h-screen ${
        darkMode 
          ? 'bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900' 
          : 'bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100'
      } flex items-center justify-center`}>
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat detail pesanan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${
      darkMode 
        ? 'bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900' 
        : 'bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100'
    }`}>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8 md:p-12 text-center">
          {/* Success Icon */}
          <div className="w-32 h-32 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl">
            <svg
              className="w-16 h-16 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🎉 Pembayaran Berhasil!
          </h1>

          <p className="text-xl text-gray-600 mb-8">
            Terima kasih telah berbelanja di Reado. Ebook Anda sudah tersedia di
            perpustakaan.
          </p>

          {/* Order Details */}
          {orderDetails && (
            <div className="bg-gray-50 rounded-2xl p-6 mb-8 text-left">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Detail Pesanan
              </h2>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Nomor Pesanan</p>
                  <p className="font-bold text-gray-900">
                    {orderDetails.order_number}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Tanggal</p>
                  <p className="font-bold text-gray-900">
                    {new Date(orderDetails.created_at || new Date()).toLocaleDateString(
                      "id-ID",
                      {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </p>
                </div>
                {orderDetails.total > 0 && (
                  <>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Total Pembayaran</p>
                      <p className="text-2xl font-bold text-emerald-600">
                        Rp {orderDetails.total?.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Status</p>
                      <span
                        className={`px-4 py-2 rounded-full font-bold ${
                          orderDetails.payment_status === "completed"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {orderDetails.payment_status === "completed"
                          ? "Berhasil"
                          : "Pending"}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Purchased Items - Only show if available */}
              {orderDetails.purchase_items && orderDetails.purchase_items.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">
                    Item yang Dibeli
                  </h3>
                  <div className="space-y-4">
                    {orderDetails.purchase_items.map(
                      (item: any, index: number) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200"
                        >
                          <div>
                            <p className="font-bold text-gray-900">
                              {item.ebooks?.title || item.name || "E-book"}
                            </p>
                            <p className="text-sm text-gray-600">
                              {item.ebooks?.author || item.author || ""}
                            </p>
                            <span
                              className={`text-xs px-3 py-1 rounded-full font-semibold mt-2 ${
                                item.purchase_type === "buy"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {item.purchase_type === "buy"
                                ? "Beli Selamanya"
                                : "Langganan 30 Hari"}
                            </span>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-gray-900">
                              Rp{" "}
                              {(item.price * item.quantity).toLocaleString(
                                "id-ID"
                              )}
                            </p>
                            <p className="text-sm text-gray-500">
                              x{item.quantity}
                            </p>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/my-library"
              className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold py-4 px-8 rounded-2xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-xl hover:shadow-2xl flex items-center justify-center gap-2"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
              Lihat Perpustakaan Saya
            </Link>

            <Link
              href="/books"
              className="border-2 border-emerald-600 text-emerald-600 font-bold py-4 px-8 rounded-2xl hover:bg-emerald-50 transition-all flex items-center justify-center gap-2"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              Lanjutkan Belanja
            </Link>
          </div>

          {/* Contact Support */}
          <div className="mt-12 pt-8 border-t border-gray-200">
            <p className="text-gray-600 mb-2">
              Butuh bantuan? Hubungi kami di:
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:support@reado.com"
                className="text-emerald-600 hover:text-emerald-700 font-semibold"
              >
                ✉️ support@reado.com
              </a>
              <a
                href="https://wa.me/6281234567890"
                className="text-emerald-600 hover:text-emerald-700 font-semibold"
              >
                💬 +62 812-3456-7890
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
