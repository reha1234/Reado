'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { CartService, CartItem } from '@/lib/services/cart.service';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

declare global {
  interface Window {
    snap: any;
  }
}

// CartItem interface is imported from CartService

type PaymentMethod = 'bank_transfer' | 'e-wallet' | 'credit_card' | 'qris';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const router = useRouter();
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!user) {
      router.push('/auth/login?redirect=/checkout&guest_cart=true');
      return;
    }
  }, [user, router]);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [selectedBank, setSelectedBank] = useState('');
  const [selectedEWallet, setSelectedEWallet] = useState('');
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const searchParams = useSearchParams();
  const supabase = createClientComponentClient();

  useEffect(() => {
    loadCart();
    loadUserDetails();
    loadMidtransScript();

    // Check if redirected from login
    const guestCart = searchParams.get("guest_cart");
    if (guestCart === "true") {
      syncCartAfterLogin();
    }
  }, []);

  const syncCartAfterLogin = async () => {
    if (user) {
      const localCart = localStorage.getItem('cart');
      if (localCart) {
        try {
          await CartService.syncCartToSupabase(user.id);
          // Reload cart from Supabase
          loadCart();
        } catch (error) {
          console.error('Error syncing cart after login:', error);
        }
      }
    }
  };

  const loadMidtransScript = () => {
    const script = document.createElement('script');
    script.src = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === 'true'
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.setAttribute('data-client-key', process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '');
    document.body.appendChild(script);
  };

  const loadCart = async () => {
    setLoading(true);

    if (user) {
      // Get cart from Supabase for logged in user
      try {
        const cart = await CartService.getCart(user.id);
        setCartItems(cart);
      } catch (error) {
        console.error('Error loading cart from service:', error);
        // Fallback to direct Supabase query
        const { data, error: supabaseError } = await supabase
          .from('cart')
          .select(`
            *,
            ebooks:ebook_id (
              id,
              title,
              author,
              price,
              cover_image
            )
          `)
          .eq('user_id', user.id);

        if (supabaseError) {
          console.error('Error loading cart:', supabaseError);
        } else if (data && data.length > 0) {
          const transformedItems = data.map(item => ({
            ...item,
            title: item.ebooks?.title || 'Unknown Title',
            author: item.ebooks?.author || 'Unknown Author',
            price: item.ebooks?.price || item.price || 0,
            subscription_price: item.subscription_price || Math.floor((item.ebooks?.price || 0) * 0.1),
            purchase_type: item.purchase_type || 'buy',
          }));
          setCartItems(transformedItems);
        }
      }
    } else {
      // Get cart from localStorage for guest
      const cart = await CartService.getCart();
      setCartItems(cart);

      // Redirect to login if guest with cart items
      if (cart.length > 0) {
        // Save cart items temporarily
        localStorage.setItem('guest_cart_backup', JSON.stringify(cart));
        router.push('/auth/login?redirect=/checkout&guest_cart=true');
        return;
      }
    }

    if (cartItems.length === 0) {
      router.push('/cart');
      return;
    }

    setLoading(false);
  };

  const loadUserDetails = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) {
      const { data: profile } = await supabase
        .from("users")
        .select("*")
        .eq("id", session.user.id)
        .single();

      setCustomerDetails({
        name:
          profile?.name ||
          session.user.user_metadata?.name ||
          session.user.email?.split("@")[0] ||
          "",
        email: session.user.email || "",
        phone: session.user.user_metadata?.phone || "",
        address: session.user.user_metadata?.address || "",
      });
    } else {
      // For guest, try to get from localStorage
      const guestDetails = localStorage.getItem("guest_checkout_details");
      if (guestDetails) {
        setCustomerDetails(JSON.parse(guestDetails));
      }
    }
  };

  // Sync cart if user logs in during checkout
  const syncCartIfNeeded = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const localCart = localStorage.getItem("cart");

    if (session && localCart) {
      try {
        const cartItems = JSON.parse(localCart);
        await fetch("/api/cart/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cartItems }),
        });
        localStorage.removeItem("cart");
      } catch (error) {
        console.error("Error syncing cart:", error);
      }
    }
  };

  const calculateTotal = () => {
    const subtotal = cartItems.reduce((sum, item) => {
      return sum + (item.purchase_type === 'buy' ? item.price : item.subscription_price) * item.quantity;
    }, 0);
    const adminFee = 5000;
    return { subtotal, adminFee, total: subtotal + adminFee };
  };

  // Add to localStorage for guest users
  const saveGuestDetails = () => {
    if (!user) {
      localStorage.setItem('guest_checkout_details', JSON.stringify(customerDetails));
    }
  };

  // Auto-save guest details
  useEffect(() => {
    if (!user && (customerDetails.name || customerDetails.email)) {
      saveGuestDetails();
    }
  }, [customerDetails, user]);

  const { subtotal, adminFee, total } = calculateTotal();

  const handleCheckout = async () => {
    // Validate customer details
    if (!customerDetails.name || !customerDetails.email || !customerDetails.phone) {
      setError("Mohon lengkapi nama, email, dan nomor HP");
      setTimeout(() => setError(''), 5000);
      return;
    }

    // Validate payment method
    if (!paymentMethod) {
      setError("Pilih metode pembayaran");
      setTimeout(() => setError(''), 5000);
      return;
    }

    if (paymentMethod === 'bank_transfer' && !selectedBank) {
      setError("Pilih bank tujuan transfer");
      setTimeout(() => setError(''), 5000);
      return;
    }

    if (paymentMethod === 'e-wallet' && !selectedEWallet) {
      setError("Pilih e-wallet");
      setTimeout(() => setError(''), 5000);
      return;
    }

    setProcessing(true);
    
    try {
      // Sync cart if needed
      await syncCartIfNeeded();

      // Prepare items for payment
      const items = cartItems.map((item) => ({
        id: item.ebook_id,
        name: item.title,
        price:
          item.purchase_type === "buy" ? item.price : item.subscription_price,
        quantity: item.quantity,
        purchase_type: item.purchase_type,
      }));

      // Get user session
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        // Save guest details for later
        localStorage.setItem(
          "guest_checkout_details",
          JSON.stringify(customerDetails)
        );
      }

      // Create payment transaction
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          customerDetails,
          paymentMethod,
          selectedBank: paymentMethod === 'bank_transfer' ? selectedBank : undefined,
          selectedEWallet: paymentMethod === 'e-wallet' ? selectedEWallet : undefined,
          userId: session?.user.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create payment');
      }

      // Open Midtrans Snap
      if (window.snap) {
        window.snap.pay(data.token, {
          onSuccess: function (result: any) {
            console.log('Payment success:', result);
            setSuccessMessage('Pembayaran berhasil! Mengalihkan...');
            // Clear cart on success
            if (session?.user.id) {
              CartService.clearCart(session.user.id);
            } else {
              CartService.clearCart();
            }
            setTimeout(() => {
              router.push(`/payment/finish?order_id=${data.order_id}`);
            }, 2000);
          },
          onPending: function (result: any) {
            console.log('Payment pending:', result);
            setSuccessMessage('Pembayaran sedang diproses...');
            setTimeout(() => {
              router.push(`/payment/pending?order_id=${data.order_id}`);
            }, 2000);
          },
          onError: function (result: any) {
            console.error('Payment error:', result);
            setError('Pembayaran gagal. Silakan coba lagi.');
            setTimeout(() => {
              router.push(`/payment/error?order_id=${data.order_id}`);
            }, 2000);
          },
          onClose: function () {
            console.log('Payment popup closed');
            setProcessing(false);
          },
        });
      } else {
        // Fallback for development
        setTimeout(() => {
          alert("Pembayaran berhasil! (Development Mode)");
          setProcessing(false);
          router.push("/dashboard");
        }, 2000);
      }

    } catch (error: any) {
      console.error('Checkout error:', error);
      setError(error.message || 'Terjadi kesalahan saat checkout');
      setTimeout(() => setError(''), 5000);
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100'} flex items-center justify-center`}>
        <div className="w-20 h-20 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100'} flex items-center justify-center`}>
        <div className="text-center">
          <span className="text-6xl block mb-4">🛒</span>
          <h2 className={`text-2xl font-bold mb-4 ${darkMode ? 'text-white' : ''}`}>Keranjang Kosong</h2>
          <Link href="/books" className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-emerald-700">
            Mulai Belanja
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100'}`}>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>{successMessage}</span>
            </div>
          </div>
        )}
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className={`text-4xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Checkout
          </h1>
          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Lengkapi detail pembelian dan pilih metode pembayaran
          </p>
        </div>
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4">
            {[
              { step: 1, label: "Keranjang", active: false },
              { step: 2, label: "Checkout", active: true },
              { step: 3, label: "Pembayaran", active: false },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center">
                <div className={`flex flex-col items-center ${item.active ? 'text-emerald-600' : darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                    item.active ? 'bg-emerald-600 text-white shadow-lg' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200'
                  }`}>
                    {item.step}
                  </div>
                  <span className="text-sm font-semibold mt-2">{item.label}</span>
                </div>
                {idx < 2 && (
                  <div className={`w-20 h-1 mx-4 ${item.active ? 'bg-emerald-600' : darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Customer Details & Payment Method */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Details */}
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white/80 backdrop-blur-xl border-white/50'} rounded-3xl shadow-xl border p-8`}>
              <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Detail Pembeli
              </h2>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    value={customerDetails.name}
                    onChange={(e) => setCustomerDetails({...customerDetails, name: e.target.value})}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                      darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'
                    }`}
                    placeholder="Masukkan nama lengkap"
                    required
                  />
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Email *
                  </label>
                  <input
                    type="email"
                    value={customerDetails.email}
                    onChange={(e) => setCustomerDetails({...customerDetails, email: e.target.value})}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                      darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'
                    }`}
                    placeholder="email@example.com"
                    required
                  />
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Nomor HP *
                  </label>
                  <input
                    type="tel"
                    value={customerDetails.phone}
                    onChange={(e) => setCustomerDetails({...customerDetails, phone: e.target.value})}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                      darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'
                    }`}
                    placeholder="+62 812-3456-7890"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Alamat Pengiriman (Opsional)
                  </label>
                  <textarea
                    value={customerDetails.address || ''}
                    onChange={(e) => setCustomerDetails({...customerDetails, address: e.target.value})}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                      darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'
                    }`}
                    placeholder="Masukkan alamat lengkap"
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white/80 backdrop-blur-xl border-white/50'} rounded-3xl shadow-xl border p-8`}>
              <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                Ringkasan Pesanan
              </h2>
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className={`flex gap-4 p-4 rounded-2xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <div className={`w-16 h-24 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl shadow-md flex-shrink-0 flex items-center justify-center`}>
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-bold mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{item.title}</h3>
                      <p className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{item.author}</p>
                      <div className="flex items-center justify-between">
                        <div>
                          <span className={`text-xs px-3 py-1 rounded-full font-semibold mr-2 ${
                            item.purchase_type === 'buy' 
                              ? 'bg-emerald-100 text-emerald-700' 
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {item.purchase_type === 'buy' ? 'BELI' : 'LANGGANAN'}
                          </span>
                          <span className={`text-xs px-3 py-1 rounded-full font-semibold ${darkMode ? 'bg-gray-600 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
                            x{item.quantity}
                          </span>
                        </div>
                        <span className="text-lg font-bold text-emerald-600">
                          Rp {((item.purchase_type === 'buy' ? item.price : item.subscription_price) * item.quantity).toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Additional Features */}
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white/80 backdrop-blur-xl border-white/50'} rounded-3xl shadow-xl border p-8`}>
              <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Informasi Tambahan
              </h2>
              
              <div className="space-y-4">
                <div className={`p-4 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-blue-50'}`}>
                  <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-blue-800'}`}>💡 Tips Pembayaran</h4>
                  <ul className={`text-sm space-y-1 ${darkMode ? 'text-gray-300' : 'text-blue-700'}`}>
                    <li>• Pastikan data pembeli sudah benar</li>
                    <li>• Simpan bukti pembayaran setelah transfer</li>
                    <li>• Pembayaran akan diverifikasi dalam 1x24 jam</li>
                    <li>• E-book akan dikirim via email setelah pembayaran dikonfirmasi</li>
                  </ul>
                </div>
                
                <div className={`p-4 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-amber-50'}`}>
                  <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-amber-800'}`}>📚 Tentang E-book</h4>
                  <ul className={`text-sm space-y-1 ${darkMode ? 'text-gray-300' : 'text-amber-700'}`}>
                    <li>• Format: PDF, EPUB, MOBI</li>
                    <li>• Akses lifetime untuk pembelian</li>
                    <li>• Bisa dibaca di semua device</li>
                    <li>• Update gratis untuk versi baru</li>
                  </ul>
                </div>
              </div>
            </div>
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white/80 backdrop-blur-xl border-white/50'} rounded-3xl shadow-xl border p-8`}>
              <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                Metode Pembayaran
              </h2>

              <div className="space-y-4">
                {/* Bank Transfer */}
                <div className={`border-2 rounded-2xl p-5 cursor-pointer transition-all ${
                  paymentMethod === 'bank_transfer' 
                    ? 'border-emerald-400 bg-emerald-50' 
                    : darkMode ? 'border-gray-600 hover:border-emerald-500' : 'border-gray-200 hover:border-emerald-300'
                }`}>
                  <label className="flex items-start gap-4 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'bank_transfer'}
                      onChange={() => setPaymentMethod('bank_transfer')}
                      className="w-5 h-5 text-emerald-600 mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <span className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Transfer Bank</span>
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold">Populer</span>
                      </div>
                      {paymentMethod === 'bank_transfer' && (
                        <div className="grid grid-cols-2 gap-3 mt-4">
                          {['BCA', 'Mandiri', 'BRI', 'BNI'].map((bank) => (
                            <button
                              key={bank}
                              onClick={() => setSelectedBank(bank)}
                              className={`p-4 border-2 rounded-xl font-bold transition-all ${
                                selectedBank === bank
                                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                                  : darkMode ? 'border-gray-600 text-gray-300 hover:border-emerald-500' : 'border-gray-200 hover:border-emerald-300'
                              }`}
                            >
                              {bank}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </label>
                </div>

                {/* E-Wallet */}
                <div className={`border-2 rounded-2xl p-5 cursor-pointer transition-all ${
                  paymentMethod === 'e-wallet' 
                    ? 'border-emerald-400 bg-emerald-50' 
                    : darkMode ? 'border-gray-600 hover:border-emerald-500' : 'border-gray-200 hover:border-emerald-300'
                }`}>
                  <label className="flex items-start gap-4 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'e-wallet'}
                      onChange={() => setPaymentMethod('e-wallet')}
                      className="w-5 h-5 text-emerald-600 mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <span className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>E-Wallet</span>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-semibold">Cepat</span>
                      </div>
                      {paymentMethod === 'e-wallet' && (
                        <div className="grid grid-cols-2 gap-3 mt-4">
                          {['GoPay', 'OVO', 'DANA', 'ShopeePay'].map((wallet) => (
                            <button
                              key={wallet}
                              onClick={() => setSelectedEWallet(wallet)}
                              className={`p-4 border-2 rounded-xl font-bold transition-all ${
                                selectedEWallet === wallet
                                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                                  : darkMode ? 'border-gray-600 text-gray-300 hover:border-emerald-500' : 'border-gray-200 hover:border-emerald-300'
                              }`}
                            >
                              {wallet}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </label>
                </div>

                {/* Credit Card */}
                <div className={`border-2 rounded-2xl p-5 cursor-pointer transition-all ${
                  paymentMethod === 'credit_card' 
                    ? 'border-emerald-400 bg-emerald-50' 
                    : darkMode ? 'border-gray-600 hover:border-emerald-500' : 'border-gray-200 hover:border-emerald-300'
                }`}>
                  <label className="flex items-center gap-4 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'credit_card'}
                      onChange={() => setPaymentMethod('credit_card')}
                      className="w-5 h-5 text-emerald-600"
                    />
                    <span className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Kartu Kredit/Debit</span>
                  </label>
                </div>

                {/* QRIS */}
                <div className={`border-2 rounded-2xl p-5 cursor-pointer transition-all ${
                  paymentMethod === 'qris' 
                    ? 'border-emerald-400 bg-emerald-50' 
                    : darkMode ? 'border-gray-600 hover:border-emerald-500' : 'border-gray-200 hover:border-emerald-300'
                }`}>
                  <label className="flex items-center gap-4 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'qris'}
                      onChange={() => setPaymentMethod('qris')}
                      className="w-5 h-5 text-emerald-600"
                    />
                    <span className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>QRIS</span>
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-semibold">Scan & Pay</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Price Summary */}
          <div className="lg:col-span-1">
            <div className={`sticky top-24 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white/80 backdrop-blur-xl border-white/50'} rounded-3xl shadow-xl border p-6 space-y-6`}>
              <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Total Pembayaran</h3>
              
              <div className="space-y-4">
                <div className={`flex justify-between ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  <span>Subtotal ({cartItems.length} item)</span>
                  <span className="font-semibold">Rp {subtotal.toLocaleString('id-ID')}</span>
                </div>
                <div className={`flex justify-between ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  <span>Biaya Admin</span>
                  <span className="font-semibold">Rp {adminFee.toLocaleString('id-ID')}</span>
                </div>
                <div className={`flex justify-between ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  <span>Pajak (PPN 11%)</span>
                  <span className="font-semibold">Rp {Math.floor(total * 0.11).toLocaleString('id-ID')}</span>
                </div>
                <div className={`border-t-2 pt-4 ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="flex justify-between text-2xl font-bold">
                    <span className={darkMode ? 'text-white' : 'text-gray-900'}>Total</span>
                    <span className="text-emerald-600">Rp {(total + Math.floor(total * 0.11)).toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={processing}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold py-4 rounded-2xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {processing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Bayar Sekarang</span>
                  </>
                )}
              </button>

              <div className="mt-6">
                <button
                  onClick={() => router.back()}
                  className={`w-full py-3 rounded-xl font-semibold transition-all ${
                    darkMode 
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  ← Kembali ke Keranjang
                </button>
              </div>

              <div className={`mt-6 p-4 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-emerald-50'}`}>
                <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-emerald-800'}`}>Metode Pembayaran Tersedia:</h4>
                <ul className={`text-sm space-y-1 ${darkMode ? 'text-gray-300' : 'text-emerald-700'}`}>
                  <li>• Transfer Bank (BCA, Mandiri, BRI, BNI)</li>
                  <li>• E-Wallet (GoPay, OVO, DANA, ShopeePay)</li>
                  <li>• Kartu Kredit/Debit</li>
                  <li>• QRIS</li>
                </ul>
              </div>

              <div className={`flex items-center justify-center gap-2 text-sm ${darkMode ? 'text-gray-400 bg-gray-700' : 'text-gray-600 bg-gray-50'} rounded-xl p-3`}>
                <svg className="w-5 h-5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Transaksi Aman & Terenkripsi</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
