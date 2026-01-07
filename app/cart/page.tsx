"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "@/contexts/ThemeContext";
import { useScaleFix } from "@/app/hooks/useScaleFix";

interface CartItem {
  id: string;
  ebook_id: string;
  title: string;
  author: string;
  publisher: string;
  cover_url: string;
  price: number;
  subscription_price: number;
  purchase_type: "buy" | "subscription";
  quantity: number;
}

export default function CartPage() {
  const { darkMode } = useTheme();
  
  // Fix untuk icon scaling issue
  useScaleFix();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [showCheckout, setShowCheckout] = useState(false);
  const router = useRouter();

  const loadCart = () => {
    try {
      const savedCart = localStorage.getItem("cart");
      if (savedCart) {
        const cart = JSON.parse(savedCart);

        // Filter out items without ID and add unique IDs to existing items
        const cleanedCart = cart.map((item: any, index: number) => {
          if (!item.id) {
            // Add unique ID for items that don't have one
            return {
              ...item,
              id: `${item.ebook_id}_${
                item.purchase_type
              }_${Date.now()}_${index}`,
            };
          }
          return item;
        });

        setCartItems(cleanedCart);

        // Update localStorage with cleaned cart
        if (cleanedCart.length !== cart.length) {
          localStorage.setItem("cart", JSON.stringify(cleanedCart));
        }
      } else {
        // Fallback to mock data if no cart in localStorage
        setTimeout(() => {
          setCartItems([
            {
              id: "1",
              ebook_id: "1",
              title: "Atomic Habits",
              author: "James Clear",
              publisher: "Gramedia Pustaka Utama",
              cover_url: "bg-gradient-to-br from-blue-400 to-blue-600",
              price: 89000,
              subscription_price: 8900,
              purchase_type: "buy",
              quantity: 1,
            },
            {
              id: "2",
              ebook_id: "2",
              title: "Filosofi Teras",
              author: "Henry Manampiring",
              publisher: "Penerbit Buku Kompas",
              cover_url: "bg-gradient-to-br from-emerald-400 to-teal-600",
              price: 79000,
              subscription_price: 7900,
              purchase_type: "subscription",
              quantity: 1,
            },
            {
              id: "3",
              ebook_id: "4",
              title: "The Psychology of Money",
              author: "Morgan Housel",
              publisher: "Harriman House",
              cover_url: "bg-gradient-to-br from-purple-400 to-pink-600",
              price: 95000,
              subscription_price: 9500,
              purchase_type: "buy",
              quantity: 1,
            },
          ]);
          setLoading(false);
        }, 500);
      }
    } catch (error) {
      console.error("Error loading cart:", error);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const updatePurchaseType = (id: string, type: "buy" | "subscription") => {
    const updatedCart = cartItems.map((item) =>
      item.id === id ? { ...item, purchase_type: type } : item
    );
    setCartItems(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));

    // Dispatch event for real-time updates
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const removeItem = (id: string) => {
    const updatedCart = cartItems.filter((item) => item.id !== id);
    setCartItems(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));

    // Dispatch event for real-time updates
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const applyPromoCode = () => {
    if (promoCode.toLowerCase() === "reado10") {
      setDiscount(0.1); // 10% discount
      alert("Kode promo READO10 berhasil diterapkan! Diskon 10%");
    } else if (promoCode.toLowerCase() === "reado20") {
      setDiscount(0.2); // 20% discount
      alert("Kode promo READO20 berhasil diterapkan! Diskon 20%");
    } else {
      alert("Kode promo tidak valid. Coba: READO10 atau READO20");
    }
  };

  // Calculate totals
  const buyItems = cartItems.filter((item) => item.purchase_type === "buy");
  const subscriptionItems = cartItems.filter(
    (item) => item.purchase_type === "subscription"
  );

  const subtotalBuy = buyItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const subtotalSubscription = subscriptionItems.reduce(
    (sum, item) => sum + item.subscription_price * item.quantity,
    0
  );

  const totalBeforeDiscount = subtotalBuy + subtotalSubscription;
  const discountAmount = totalBeforeDiscount * discount;
  const total = totalBeforeDiscount - discountAmount;

  const handleCheckout = () => {
    // Navigate to checkout page
    router.push('/checkout');
  };

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          darkMode
            ? "bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900"
            : "bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100"
        }`}
      >
        <div className="text-center">
          <div
            className={`w-20 h-20 border-4 ${
              darkMode
                ? "border-emerald-400 border-t-transparent"
                : "border-emerald-600 border-t-transparent"
            } rounded-full animate-spin mx-auto mb-6`}
          ></div>
          <p
            className={`font-medium ${
              darkMode ? "text-stone-300" : "text-gray-600"
            }`}
          >
            Memuat keranjang...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${
        darkMode
          ? "bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900"
          : "bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100"
      }`}
    >

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div
          className={`rounded-2xl shadow-lg border p-6 mb-8 ${
            darkMode
              ? "bg-stone-800/50 backdrop-blur-xl border-stone-700"
              : "bg-white/80 backdrop-blur-xl border-white/50"
          }`}
        >
          <div className="flex items-center justify-between">
            <h1
              className={`text-2xl font-bold flex items-center gap-3 ${
                darkMode ? "text-white" : "text-gray-900"
              }`}
            >
              <svg
                className="w-8 h-8 text-emerald-600"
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
              🛒 Keranjang Belanja
            </h1>
            <div className="flex items-center gap-4">
              <span
                className={`text-sm ${
                  darkMode ? "text-stone-400" : "text-gray-600"
                }`}
              >
                {cartItems.length} item{cartItems.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>

        {cartItems.length === 0 ? (
          // Empty Cart
          <div
            className={`text-center py-20 rounded-3xl ${
              darkMode
                ? "bg-stone-800/50 backdrop-blur-xl border border-stone-700"
                : "bg-white/80 backdrop-blur-xl border border-white/50"
            }`}
          >
            <div
              className={`w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-8 ${
                darkMode
                  ? "bg-gradient-to-br from-stone-700 to-stone-800"
                  : "bg-gradient-to-br from-gray-100 to-gray-200"
              }`}
            >
              <span className="text-6xl">🛒</span>
            </div>
            <h2
              className={`text-3xl font-bold mb-4 ${
                darkMode ? "text-white" : "text-gray-900"
              }`}
            >
              Keranjang Belanja Kosong
            </h2>
            <p
              className={`mb-8 ${
                darkMode ? "text-stone-400" : "text-gray-600"
              }`}
            >
              Belum ada produk di keranjang Anda
            </p>
            <Link
              href="/books"
              className={`inline-flex items-center gap-3 font-bold px-8 py-4 rounded-2xl transition-all shadow-xl hover:shadow-2xl hover:scale-105 ${
                darkMode
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700"
                  : "bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700"
              }`}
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
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span>Mulai Belanja</span>
            </Link>
          </div>
        ) : (
          // Cart with Items
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-3xl shadow-lg border p-6 hover:shadow-xl transition-all ${
                    darkMode
                      ? "bg-stone-800/50 backdrop-blur-xl border-stone-700"
                      : "bg-white/80 backdrop-blur-xl border-white/50"
                  }`}
                >
                  <div className="flex gap-6">
                    {/* Cover Image */}
                    <div className="w-24 h-36 flex-shrink-0 rounded-xl overflow-hidden shadow-lg">
                      <div className={`w-full h-full ${item.cover_url}`}></div>
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3
                            className={`font-bold text-lg mb-1 ${
                              darkMode ? "text-white" : "text-gray-900"
                            }`}
                          >
                            {item.title}
                          </h3>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all"
                          title="Hapus dari keranjang"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>

                      {/* Purchase Type Selection */}
                      <div className="space-y-3">
                        <p
                          className={`text-sm font-semibold mb-2 ${
                            darkMode ? "text-stone-300" : "text-gray-700"
                          }`}
                        >
                          Pilih Jenis Pembelian:
                        </p>

                        {/* Buy Option */}
                        <label
                          className={`flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all ${
                            item.purchase_type === "buy"
                              ? darkMode
                                ? "bg-emerald-900/30 border-2 border-emerald-400 shadow-lg"
                                : "bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-400 shadow-lg"
                              : darkMode
                              ? "bg-stone-700 border-2 border-stone-600 hover:border-emerald-400"
                              : "bg-gray-50 border-2 border-gray-200 hover:border-emerald-300"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name={`purchase-type-${item.id}`}
                              checked={item.purchase_type === "buy"}
                              onChange={() =>
                                updatePurchaseType(item.id, "buy")
                              }
                              className="w-5 h-5 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <svg
                                  className="w-4 h-4 text-emerald-600"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                                </svg>
                                <span className="font-bold text-emerald-700">
                                  BELI & DOWNLOAD
                                </span>
                              </div>
                              <p className="text-xs text-emerald-600 mt-1">
                                Milik selamanya + Download offline
                              </p>
                            </div>
                          </div>
                          <span className="text-xl font-bold text-emerald-700">
                            Rp {(item.price || 0).toLocaleString("id-ID")}
                          </span>
                        </label>

                        {/* Subscription Option */}
                        <label
                          className={`flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all ${
                            item.purchase_type === "subscription"
                              ? darkMode
                                ? "bg-amber-900/30 border-2 border-amber-400 shadow-lg"
                                : "bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-400 shadow-lg"
                              : darkMode
                              ? "bg-stone-700 border-2 border-stone-600 hover:border-amber-400"
                              : "bg-gray-50 border-2 border-gray-200 hover:border-amber-300"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name={`purchase-type-${item.id}`}
                              checked={item.purchase_type === "subscription"}
                              onChange={() =>
                                updatePurchaseType(item.id, "subscription")
                              }
                              className="w-5 h-5 text-amber-600 focus:ring-amber-500 cursor-pointer"
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <svg
                                  className="w-4 h-4 text-amber-600"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                                <span className="font-bold text-amber-700">
                                  BACA BULANAN
                                </span>
                              </div>
                              <p className="text-xs text-amber-600 mt-1">
                                Baca online selama 30 hari
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xl font-bold text-amber-700">
                              Rp{" "}
                              {(item.subscription_price || 0).toLocaleString(
                                "id-ID"
                              )}
                            </span>
                            <p className="text-xs text-amber-600">/bulan</p>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Continue Shopping */}
              <Link
                href="/books"
                className={`inline-flex items-center gap-2 font-semibold group ${
                  darkMode
                    ? "text-emerald-400 hover:text-emerald-300"
                    : "text-emerald-600 hover:text-emerald-700"
                }`}
              >
                <svg
                  className="w-5 h-5 group-hover:-translate-x-1 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                <span>Lanjutkan Belanja</span>
              </Link>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div
                className={`sticky top-24 rounded-3xl shadow-xl border p-6 space-y-6 ${
                  darkMode
                    ? "bg-stone-800/50 backdrop-blur-xl border-stone-700"
                    : "bg-white/80 backdrop-blur-xl border-white/50"
                }`}
              >
                <h2
                  className={`text-2xl font-bold flex items-center gap-2 ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}
                >
                  <svg
                    className="w-7 h-7 text-emerald-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                  Ringkasan Pesanan
                </h2>

                {/* Summary Details */}
                <div className="space-y-4">
                  {/* Buy Items */}
                  {buyItems.length > 0 && (
                    <div
                      className={`rounded-xl p-4 border-2 ${
                        darkMode
                          ? "bg-emerald-900/30 border-emerald-600"
                          : "bg-emerald-50 border-emerald-200"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <svg
                          className="w-5 h-5 text-emerald-600"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                        </svg>
                        <span className="font-bold text-emerald-700">
                          Pembelian ({buyItems.length} item)
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-bold text-emerald-700">
                          Rp {subtotalBuy.toLocaleString("id-ID")}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Subscription Items */}
                  {subscriptionItems.length > 0 && (
                    <div
                      className={`rounded-xl p-4 border-2 ${
                        darkMode
                          ? "bg-amber-900/30 border-amber-600"
                          : "bg-amber-50 border-amber-200"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <svg
                          className="w-5 h-5 text-amber-600"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="font-bold text-amber-700">
                          Langganan ({subscriptionItems.length} item)
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-bold text-amber-700">
                          Rp {subtotalSubscription.toLocaleString("id-ID")}
                        </span>
                        <p className="text-xs text-amber-600 mt-1">per bulan</p>
                      </div>
                    </div>
                  )}

                  <div
                    className={`border-t-2 pt-4 space-y-3 ${
                      darkMode ? "border-stone-600" : "border-gray-200"
                    }`}
                  >
                    <div
                      className={`flex justify-between ${
                        darkMode ? "text-stone-400" : "text-gray-600"
                      }`}
                    >
                      <span>Subtotal:</span>
                      <span className="font-semibold">
                        Rp {totalBeforeDiscount.toLocaleString("id-ID")}
                      </span>
                    </div>

                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-600">
                        <span>Diskon ({(discount * 100).toFixed(0)}%):</span>
                        <span className="font-semibold">
                          - Rp {discountAmount.toLocaleString("id-ID")}
                        </span>
                      </div>
                    )}

                    <div
                      className={`flex justify-between text-xl font-bold pt-3 border-t-2 ${
                        darkMode
                          ? "border-stone-600 text-white"
                          : "border-gray-200 text-gray-900"
                      }`}
                    >
                      <span>Total:</span>
                      <span className="text-emerald-600">
                        Rp {total.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Promo Code */}
                <div>
                  <label
                    className={`block text-sm font-semibold mb-2 ${
                      darkMode ? "text-stone-300" : "text-gray-700"
                    }`}
                  >
                    Kode Promo:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Masukkan kode promo"
                      className={`flex-1 px-4 py-3 border-2 rounded-xl focus:ring-2 transition-all ${
                        darkMode
                          ? "bg-stone-700 border-stone-600 text-white placeholder-stone-400 focus:ring-emerald-500 focus:border-emerald-500"
                          : "px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      }`}
                    />
                    <button
                      onClick={applyPromoCode}
                      className={`px-6 py-3 font-semibold rounded-xl transition-all ${
                        darkMode
                          ? "bg-stone-600 text-white hover:bg-stone-500"
                          : "bg-gray-800 text-white hover:bg-gray-900"
                      }`}
                    >
                      Pakai
                    </button>
                  </div>
                  <p
                    className={`text-xs mt-2 ${
                      darkMode ? "text-stone-400" : "text-gray-500"
                    }`}
                  >
                    💡 Coba kode: READO10 (10%) atau READO20 (20%)
                  </p>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={handleCheckout}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold py-4 rounded-2xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-xl hover:shadow-2xl hover:scale-105 flex items-center justify-center gap-2"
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
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                  <span>Checkout Sekarang</span>
                </button>

                {/* Security Badge */}
                <div
                  className={`flex items-center justify-center gap-2 text-sm rounded-xl p-3 ${
                    darkMode
                      ? "bg-stone-700 text-stone-300"
                      : "bg-gray-50 text-gray-600"
                  }`}
                >
                  <svg
                    className="w-5 h-5 text-emerald-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>Pembayaran Aman & Terenkripsi</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
