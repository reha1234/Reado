"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/layout/Navbar";
import ProductDetail from "@/components/shop/ProductDetail";
import ProductTabs from "@/components/shop/ProductTabs";

interface Review {
  id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
  helpful_count: number;
}

interface Ebook {
  id: string;
  title: string;
  author: string;
  publisher: string;
  price: number;
  subscription_price: number;
  cover_url: string;
  rating: number;
  total_reviews: number;
  genre: string[];
  tags: string[];
  pages: number;
  language: string;
  isbn: string;
  published_date: string;
  description: string;
  is_bestseller: boolean;
  is_new: boolean;
  preview_url?: string;
  reviews: Review[];
}

export default function ProductDetailPage() {
  const params = useParams();
  const [ebook, setEbook] = useState<Ebook | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPurchaseType, setSelectedPurchaseType] = useState<'buy' | 'subscription'>('buy');
  const [showPreview, setShowPreview] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'details' | 'reviews'>('description');

  // Mock data
  const mockEbook: Ebook = {
    id: "1",
    title: "Atomic Habits: Perubahan Kecil yang Memberikan Hasil Luar Biasa",
    author: "James Clear",
    publisher: "Gramedia Pustaka Utama",
    price: 99000,
    subscription_price: 29000,
    cover_url: "bg-gradient-to-br from-orange-400 to-red-600",
    rating: 4.8,
    total_reviews: 2847,
    genre: ["Self-Help", "Productivity", "Psychology"],
    tags: ["Habits", "Personal Growth", "Success"],
    pages: 320,
    language: "id",
    isbn: "978-602-061-324-5",
    published_date: "2021-03-15",
    description: "Buku ini mengajarkan cara membangun kebiasaan baik dan menghilangkan kebiasaan buruk menggunakan pendekatan 1% lebih baik setiap hari. James Clear menunjukkan bahwa perubahan kecil yang konsisten dapat menghasilkan hasil yang luar biasa.",
    is_bestseller: true,
    is_new: false,
    preview_url: "/preview/atomic-habits",
    reviews: [
      {
        id: "1",
        user_name: "Andi Pratama",
        rating: 5,
        comment: "Buku yang sangat menginspirasi! Sudah 3 bulan menerapkan dan hidup saya berubah.",
        created_at: "2024-01-15",
        helpful_count: 234
      },
      {
        id: "2", 
        user_name: "Sarah Wijaya",
        rating: 4,
        comment: "Konsepnya bagus, tapi beberapa bagian terlalu teoretis. Overall recommended!",
        created_at: "2024-01-10",
        helpful_count: 156
      }
    ]
  };

  useEffect(() => {
    // Simulate fetching product data
    setTimeout(() => {
      setEbook(mockEbook);
      setLoading(false);
    }, 1000);
  }, [params.id]);

  const addToCart = (purchaseType: 'buy' | 'subscription') => {
    // Get existing cart from localStorage
    const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    const cartItem = {
      ebook_id: ebook?.id,
      title: ebook?.title,
      author: ebook?.author,
      cover_url: ebook?.cover_url,
      price: purchaseType === 'buy' ? ebook?.price : ebook?.subscription_price,
      purchase_type: purchaseType,
      quantity: 1
    };

    const updatedCart = [...existingCart, cartItem];
    localStorage.setItem('cart', JSON.stringify(updatedCart));

    // Trigger custom event for real-time cart updates
    window.dispatchEvent(new Event('cartUpdated'));

    alert(`${ebook?.title} ditambahkan ke keranjang!`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Memuat detail produk...</p>
        </div>
      </div>
    );
  }

  if (!ebook) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Produk Tidak Ditemukan</h1>
          <Link href="/shop" className="text-emerald-600 hover:text-emerald-700 font-semibold">
            Kembali ke Toko
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      <Navbar showSearch={false} showHero={false} />

      {/* Breadcrumb */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-2 text-sm">
            <Link href="/" className="text-gray-500 hover:text-gray-700">Beranda</Link>
            <span className="text-gray-400">/</span>
            <Link href="/shop" className="text-gray-500 hover:text-gray-700">Toko</Link>
            <span className="text-gray-400">/</span>
            <span className="text-gray-900 font-medium">{ebook.title}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ProductDetail ebook={ebook} addToCart={addToCart} />
        <ProductTabs ebook={ebook} />
      </div>
    </div>
  );
}
