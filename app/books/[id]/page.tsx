"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

interface Review {
  id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
  helpful_count: number;
}

interface Book {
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

export default function BookDetailPage() {
  const params = useParams();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPurchaseType, setSelectedPurchaseType] = useState<
    "buy" | "subscription"
  >("buy");
  const [showPreview, setShowPreview] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "description" | "details" | "reviews"
  >("description");
  const [wishlist, setWishlist] = useState<string[]>([]);

  // Sample books data (sama dengan di books page)
  const sampleBooks: Book[] = [
    {
      id: "1",
      title: "Atomic Habits",
      author: "James Clear",
      publisher: "Gramedia Pustaka Utama",
      price: 89000,
      subscription_price: 8900,
      cover_url: "bg-gradient-to-br from-blue-400 to-blue-600",
      rating: 4.8,
      total_reviews: 2453,
      genre: ["Pengembangan Diri", "Psikologi"],
      tags: ["Kebiasaan", "Produktivitas", "Mindset"],
      pages: 320,
      language: "Indonesia",
      is_bestseller: true,
      is_new: false,
      description: "Buku tentang bagaimana membangun kebiasaan baik dan menghilangkan kebiasaan buruk dengan metode yang terbukti secara ilmiah.",
      published_date: "2018-10-16",
      isbn: "978-602-452-698-6",
      reviews: [
        {
          id: "1",
          user_name: "Budi Santoso",
          rating: 5,
          comment: "Buku yang sangat bagus! Mengubah perspektif saya tentang membangun kebiasaan. Highly recommended!",
          created_at: "2024-12-15",
          helpful_count: 234,
        },
        {
          id: "2",
          user_name: "Siti Nurhaliza",
          rating: 5,
          comment: "Praktis dan mudah dipahami. Sudah mulai menerapkan beberapa tips dari buku ini dan hasilnya luar biasa.",
          created_at: "2024-12-10",
          helpful_count: 189,
        },
        {
          id: "3",
          user_name: "Ahmad Wijaya",
          rating: 4,
          comment: "Buku yang bagus, tapi beberapa bagian terasa repetitif. Overall tetap worth it untuk dibaca.",
          created_at: "2024-12-05",
          helpful_count: 67,
        },
      ],
    },
    {
      id: "2",
      title: "7 Habits",
      author: "Stephen Covey",
      publisher: "Gramedia",
      price: 95000,
      subscription_price: 9500,
      cover_url: "bg-gradient-to-br from-green-400 to-emerald-600",
      rating: 4.7,
      total_reviews: 1876,
      genre: ["Pengembangan Diri", "Bisnis"],
      tags: ["Kepemimpinan", "Efektivitas", "Sukses"],
      pages: 381,
      language: "Indonesia",
      is_bestseller: true,
      is_new: false,
      description: "Tujuh kebiasaan orang yang sangat efektif untuk mencapai kesuksesan dalam hidup dan karir.",
      published_date: "2019-03-15",
      isbn: "978-602-03-2894-5",
      reviews: [
        {
          id: "1",
          user_name: "Rina Wijaya",
          rating: 5,
          comment: "Buku wajib baca untuk siapa saja yang ingin meningkatkan produktivitas.",
          created_at: "2024-11-20",
          helpful_count: 145,
        },
      ],
    },
    {
      id: "3",
      title: "Sapiens",
      author: "Yuval Noah Harari",
      publisher: "Kepustakaan Populer Gramedia",
      price: 125000,
      subscription_price: 12500,
      cover_url: "bg-gradient-to-br from-orange-400 to-red-500",
      rating: 4.7,
      total_reviews: 5672,
      genre: ["Sejarah", "Sains", "Sosial"],
      tags: ["Antropologi", "Evolusi", "Masyarakat"],
      pages: 512,
      language: "Indonesia",
      is_bestseller: true,
      is_new: false,
      description: "Perjalanan sejarah umat manusia dari zaman batu hingga revolusi teknologi abad ke-21.",
      published_date: "2017-05-01",
      isbn: "978-602-424-416-3",
      reviews: [
        {
          id: "1",
          user_name: "Diana Putri",
          rating: 5,
          comment: "Buku yang mengubah cara pandang saya tentang sejarah manusia.",
          created_at: "2024-10-15",
          helpful_count: 298,
        },
      ],
    },
    {
      id: "4",
      title: "The Psychology of Money",
      author: "Morgan Housel",
      publisher: "Penerbit Bhuana Ilmu Populer",
      price: 95000,
      subscription_price: 9500,
      cover_url: "bg-gradient-to-br from-purple-400 to-pink-600",
      rating: 4.8,
      total_reviews: 1834,
      genre: ["Keuangan", "Psikologi", "Bisnis"],
      tags: ["Uang", "Kekayaan", "Perilaku"],
      pages: 256,
      language: "Indonesia",
      is_bestseller: true,
      is_new: true,
      description: "Pelajaran penting tentang uang, investasi, dan pengambilan keputusan keuangan.",
      published_date: "2021-03-01",
      isbn: "978-623-227-514-8",
      reviews: [
        {
          id: "1",
          user_name: "Budi Kurniawan",
          rating: 5,
          comment: "Wajib baca untuk siapa saja yang ingin mengelola keuangan dengan bijak.",
          created_at: "2024-11-25",
          helpful_count: 167,
        },
      ],
    },
    {
      id: "5",
      title: "Laskar Pelangi",
      author: "Andrea Hirata",
      publisher: "Bentang Pustaka",
      price: 75000,
      subscription_price: 7500,
      cover_url: "bg-gradient-to-br from-yellow-400 to-orange-500",
      rating: 4.9,
      total_reviews: 4521,
      genre: ["Fiksi", "Drama", "Inspirasi"],
      tags: ["Indonesia", "Pendidikan", "Perjuangan"],
      pages: 534,
      language: "Indonesia",
      is_bestseller: false,
      is_new: false,
      description: "Kisah perjuangan sekelompok anak miskin di Belitung yang bersekolah dengan fasilitas terbatas namun penuh semangat.",
      published_date: "2005-08-01",
      isbn: "979-3062-79-7",
      reviews: [
        {
          id: "1",
          user_name: "Siti Aminah",
          rating: 5,
          comment: "Novel Indonesia terbaik yang pernah saya baca! Sangat menginspirasi.",
          created_at: "2024-09-20",
          helpful_count: 412,
        },
      ],
    },
    {
      id: "6",
      title: "Man's Search for Meaning",
      author: "Viktor E. Frankl",
      publisher: "Beacon Press",
      price: 85000,
      subscription_price: 8500,
      cover_url: "bg-gradient-to-br from-gray-600 to-stone-800",
      rating: 4.9,
      total_reviews: 6234,
      genre: ["Psikologi", "Filsafat", "Biografi"],
      tags: ["Makna Hidup", "Holocaust", "Logoterapi"],
      pages: 184,
      language: "Indonesia",
      is_bestseller: true,
      is_new: false,
      description: "Pengalaman seorang psikiater di kamp konsentrasi Nazi dan penemuannya tentang makna hidup.",
      published_date: "2006-06-01",
      isbn: "978-080-701-427-1",
      reviews: [
        {
          id: "1",
          user_name: "Ahmad Fauzi",
          rating: 5,
          comment: "Buku yang sangat mendalam dan mengubah perspektif tentang hidup.",
          created_at: "2024-08-15",
          helpful_count: 523,
        },
      ],
    },
    {
      id: "7",
      title: "Deep Work",
      author: "Cal Newport",
      publisher: "Grand Central Publishing",
      price: 92000,
      subscription_price: 9200,
      cover_url: "bg-gradient-to-br from-indigo-400 to-blue-600",
      rating: 4.7,
      total_reviews: 1567,
      genre: ["Produktivitas", "Bisnis", "Teknologi"],
      tags: ["Fokus", "Kerja", "Konsentrasi"],
      pages: 304,
      language: "Indonesia",
      is_bestseller: false,
      is_new: true,
      description: "Strategi untuk bekerja dengan fokus penuh di dunia yang penuh gangguan.",
      published_date: "2016-01-05",
      isbn: "978-145-558-669-1",
      reviews: [
        {
          id: "1",
          user_name: "Rina Susanti",
          rating: 4,
          comment: "Buku yang sangat praktis untuk meningkatkan fokus kerja.",
          created_at: "2024-10-30",
          helpful_count: 89,
        },
      ],
    },
    {
      id: "8",
      title: "The Subtle Art of Not Giving a F*ck",
      author: "Mark Manson",
      publisher: "HarperOne",
      price: 88000,
      subscription_price: 8800,
      cover_url: "bg-gradient-to-br from-red-400 to-pink-600",
      rating: 4.6,
      total_reviews: 2876,
      genre: ["Pengembangan Diri", "Filsafat"],
      tags: ["Mindset", "Kebahagiaan", "Modern"],
      pages: 224,
      language: "Indonesia",
      is_bestseller: true,
      is_new: false,
      description: "Pendekatan kontra-intuitif untuk menjalani kehidupan yang baik.",
      published_date: "2016-09-13",
      isbn: "978-006-245-771-4",
      reviews: [
        {
          id: "1",
          user_name: "Budi Hermawan",
          rating: 5,
          comment: "Brilian! Sangat jujur dan tidak bertele-tele.",
          created_at: "2024-09-10",
          helpful_count: 234,
        },
      ],
    },
    {
      id: "9",
      title: "Rich Dad Poor Dad",
      author: "Robert T. Kiyosaki",
      publisher: "Gramedia Pustaka Utama",
      price: 82000,
      subscription_price: 8200,
      cover_url: "bg-gradient-to-br from-amber-400 to-orange-600",
      rating: 4.7,
      total_reviews: 4123,
      genre: ["Keuangan", "Bisnis", "Investasi"],
      tags: ["Keuangan", "Investasi", "Literasi"],
      pages: 336,
      language: "Indonesia",
      is_bestseller: true,
      is_new: false,
      description: "Perbedaan pola pikir orang kaya dan orang miskin dalam mengelola uang.",
      published_date: "2017-01-01",
      isbn: "978-602-03-2894-5",
      reviews: [
        {
          id: "1",
          user_name: "Siti Nurjanah",
          rating: 4,
          comment: "Dasar keuangan yang sangat penting untuk dipahami.",
          created_at: "2024-07-22",
          helpful_count: 156,
        },
      ],
    },
    {
      id: "10",
      title: "The Alchemist",
      author: "Paulo Coelho",
      publisher: "HarperOne",
      price: 76000,
      subscription_price: 7600,
      cover_url: "bg-gradient-to-br from-yellow-400 to-red-500",
      rating: 4.8,
      total_reviews: 5892,
      genre: ["Fiksi", "Filsafat", "Inspirasi"],
      tags: ["Perjalanan", "Takdir", "Impian"],
      pages: 208,
      language: "Indonesia",
      is_bestseller: true,
      is_new: false,
      description: "Kisah pengembaraan seorang gembala Andalusia mencari harta karun di piramida Mesir.",
      published_date: "1993-04-25",
      isbn: "978-006-231-500-7",
      reviews: [
        {
          id: "1",
          user_name: "Dedi Kurniawan",
          rating: 5,
          comment: "Novel inspiratif yang menyentuh hati.",
          created_at: "2024-06-18",
          helpful_count: 445,
        },
      ],
    },
    {
      id: "11",
      title: "Thinking, Fast and Slow",
      author: "Daniel Kahneman",
      publisher: "Gramedia",
      price: 110000,
      subscription_price: 11000,
      cover_url: "bg-gradient-to-br from-teal-400 to-cyan-600",
      rating: 4.6,
      total_reviews: 3245,
      genre: ["Psikologi", "Sains", "Non-fiksi"],
      tags: ["Pikiran", "Keputusan", "Neuroscience"],
      pages: 499,
      language: "Indonesia",
      is_bestseller: true,
      is_new: false,
      description: "Eksplorasi tentang dua sistem yang mengatur cara kita berpikir dan membuat keputusan.",
      published_date: "2011-10-25",
      isbn: "978-0-374-27563-1",
      reviews: [
        {
          id: "1",
          user_name: "Maya Sari",
          rating: 4,
          comment: "Berat tapi sangat worth it untuk dipelajari.",
          created_at: "2024-08-05",
          helpful_count: 178,
        },
      ],
    },
    {
      id: "12",
      title: "The 4-Hour Workweek",
      author: "Tim Ferriss",
      publisher: "Crown Business",
      price: 98000,
      subscription_price: 9800,
      cover_url: "bg-gradient-to-br from-purple-500 to-indigo-600",
      rating: 4.4,
      total_reviews: 2143,
      genre: ["Bisnis", "Pengembangan Diri", "Produktivitas"],
      tags: ["Lifestyle", "Entrepreneurship", "Efisiensi"],
      pages: 308,
      language: "Indonesia",
      is_bestseller: false,
      is_new: false,
      description: "Escape 9-5, live anywhere, and join the new rich.",
      published_date: "2007-04-15",
      isbn: "978-0-307-35313-9",
      reviews: [
        {
          id: "1",
          user_name: "Ricky Wijaya",
          rating: 4,
          comment: "Ide-ide menarik tentang produktivitas dan lifestyle design.",
          created_at: "2024-09-28",
          helpful_count: 92,
        },
      ],
    },
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      // Debug: Log parameter yang diterima
      console.log('=== DEBUG BOOK LOOKUP ===');
      console.log('params.id:', params.id);
      console.log('typeof params.id:', typeof params.id);
      
      // Cari buku berdasarkan ID dari parameter
      const bookId = params.id as string;
      console.log('bookId after casting:', bookId);
      
      // Debug: Log semua available books
      console.log('Available books:', sampleBooks.map(b => ({ id: b.id, title: b.title })));
      
      const foundBook = sampleBooks.find(book => book.id === bookId);
      console.log('Found book:', foundBook);
      
      if (foundBook) {
        setBook(foundBook);
        console.log('✅ SUCCESS: Book found and set:', foundBook.title);
      } else {
        console.error('❌ ERROR: Book not found with ID:', bookId);
        console.log('Trying to find with string comparison...');
        // Try alternative matching
        const altBook = sampleBooks.find(book => String(book.id) === String(bookId));
        if (altBook) {
          setBook(altBook);
          console.log('✅ SUCCESS: Book found with alternative matching:', altBook.title);
        } else {
          // Fallback ke buku pertama jika tidak ditemukan
          setBook(sampleBooks[0]);
          console.log('⚠️ FALLBACK: Using first book:', sampleBooks[0].title);
        }
      }
      console.log('=== END DEBUG ===');
      setLoading(false);
    }, 500);
  }, [params.id]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]') as string[];
      setWishlist(savedWishlist);
    }

    // Listen for wishlist updates from other pages
    const handleWishlistUpdate = () => {
      if (typeof window !== 'undefined') {
        const updatedWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]') as string[];
        setWishlist(updatedWishlist);
      }
    };

    window.addEventListener('wishlistUpdated', handleWishlistUpdate);

    return () => {
      window.removeEventListener('wishlistUpdated', handleWishlistUpdate);
    };
  }, []);

  const toggleWishlist = (bookId: string) => {
    // Validate input
    if (!bookId) {
      return;
    }
    
    // Get current wishlist from localStorage to ensure consistency
    const currentWishlist = typeof window !== 'undefined' 
      ? (JSON.parse(localStorage.getItem('wishlist') || '[]') as string[])
      : wishlist;
    
    // Remove duplicates and check if book exists
    const uniqueWishlist = Array.from(new Set(currentWishlist));
    const exists = uniqueWishlist.includes(bookId);
    
    // Toggle book in wishlist
    const newWishlist = exists 
      ? uniqueWishlist.filter(id => id !== bookId)
      : [...uniqueWishlist, bookId];
    
    setWishlist(newWishlist);
    
    // Save to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('wishlist', JSON.stringify(newWishlist));
      
      // Trigger navbar update
      window.dispatchEvent(new Event('wishlistUpdated'));
    }
  };

  const addToCart = () => {
    // Validate book exists
    if (!book) return;
    
    // Get current cart from localStorage
    const currentCart = typeof window !== 'undefined' 
      ? (JSON.parse(localStorage.getItem('cart') || '[]') as any[])
      : [];
    
    // Check if book already in cart with same purchase type
    const existingItem = currentCart.find(item => 
      item.id === book.id && item.purchaseType === selectedPurchaseType
    );
    
    if (existingItem) {
      // Update quantity if already exists
      const updatedCart = currentCart.map(item => 
        item.id === book.id && item.purchaseType === selectedPurchaseType
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('cart', JSON.stringify(updatedCart));
        window.dispatchEvent(new Event('cartUpdated'));
      }
    } else {
      // Add new item to cart
      const cartItem = {
        id: book.id,
        title: book.title,
        author: book.author,
        cover_url: book.cover_url,
        price: selectedPurchaseType === 'buy' ? book.price : book.subscription_price,
        purchaseType: selectedPurchaseType,
        quantity: 1,
        added_at: new Date().toISOString()
      };
      
      const newCart = [...currentCart, cartItem];
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('cart', JSON.stringify(newCart));
        window.dispatchEvent(new Event('cartUpdated'));
      }
    }
    
    // Redirect to cart page
    window.location.href = '/cart';
  };

  if (loading || !book) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-gray-600 dark:text-gray-300 font-medium">
            Memuat detail buku...
          </p>
        </div>
      </div>
    );
  }

  // Fungsi untuk render bintang rating
  const renderStars = (rating: number, size = "w-5 h-5") => {
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <svg
            key={i}
            className={`${size} ${
              i < Math.floor(rating)
                ? "text-amber-400 fill-current"
                : "text-gray-300 dark:text-gray-600"
            }`}
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
      {/* Breadcrumb */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 text-sm">
            <Link
              href="/"
              className="text-gray-600 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              Beranda
            </Link>
            <svg
              className="w-4 h-4 text-gray-400 dark:text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
            <Link
              href="/books"
              className="text-gray-600 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              Buku
            </Link>
            <svg
              className="w-4 h-4 text-gray-400 dark:text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
            <span className="text-gray-900 dark:text-white font-semibold truncate max-w-xs md:max-w-lg">
              {book.title}
            </span>
          </div>
        </div>
      </div>

      {/* Debug Info - Untuk troubleshooting */}
      <div className="mb-4 p-4 bg-yellow-100 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-600 rounded-lg">
        <h3 className="font-bold text-yellow-800 dark:text-yellow-200 mb-2">Debug Info:</h3>
        <p className="text-sm text-yellow-700 dark:text-yellow-300">URL ID: {params.id}</p>
        <p className="text-sm text-yellow-700 dark:text-yellow-300">Book ID: {book?.id}</p>
        <p className="text-sm text-yellow-700 dark:text-yellow-300">Book Title: {book?.title}</p>
        <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2">
          Available IDs: {sampleBooks.map(b => b.id).join(', ')}
        </p>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Cover & Actions */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Cover */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-300">
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-lg mb-4">
                  <div className={`w-full h-full ${book.cover_url}`}></div>
                  {/* Badges */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {book.is_bestseller && (
                      <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-bold px-4 py-2 rounded-full shadow-lg">
                        🔥 BESTSELLER
                      </span>
                    )}
                    {book.is_new && (
                      <span className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-bold px-4 py-2 rounded-full shadow-lg">
                        ✨ BARU
                      </span>
                    )}
                  </div>
                </div>

                {/* Preview Button */}
                <button
                  onClick={() => setShowPreview(true)}
                  className="w-full bg-gray-800 dark:bg-gray-700 text-white font-semibold py-3 rounded-lg hover:bg-gray-900 dark:hover:bg-gray-600 transition-colors mb-4 flex items-center justify-center gap-2"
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
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                  <span>Preview Buku</span>
                </button>

                {/* Share & Wishlist */}
                <div className="flex gap-2">
                  <button className="flex-1 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold py-3 rounded-lg hover:border-emerald-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors flex items-center justify-center gap-2">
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
                        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                      />
                    </svg>
                    <span>Bagikan</span>
                  </button>
                  <button 
                    onClick={() => toggleWishlist(book.id)}
                    className={`px-4 border-2 font-semibold rounded-lg transition-colors ${
                      wishlist.includes(book.id)
                        ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:border-red-600'
                        : 'border-red-300 dark:border-red-600 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-400'
                    }`}
                    title={wishlist.includes(book.id) ? "Hapus dari Wishlist" : "Tambah ke Wishlist"}
                  >
                    <svg
                      className="w-6 h-6"
                      fill={wishlist.includes(book.id) ? "currentColor" : "none"}
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Purchase Options */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 space-y-4 transition-colors duration-300">
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">
                  Pilih Jenis Pembelian:
                </h3>

                {/* Buy Option */}
                <label
                  className={`flex flex-col p-4 rounded-xl cursor-pointer transition-all ${
                    selectedPurchaseType === "buy"
                      ? "bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 border-2 border-emerald-400 shadow-lg"
                      : "bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 hover:border-emerald-300"
                  }`}
                >
                  <div className="flex items-start gap-3 mb-2">
                    <input
                      type="radio"
                      name="purchase-type"
                      checked={selectedPurchaseType === "buy"}
                      onChange={() => setSelectedPurchaseType("buy")}
                      className="w-5 h-5 text-emerald-600 dark:text-emerald-400 focus:ring-emerald-500 cursor-pointer mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <svg
                          className="w-5 h-5 text-emerald-600 dark:text-emerald-400"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                        </svg>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400 text-lg">
                          BELI & DOWNLOAD
                        </span>
                      </div>
                      <ul className="text-sm text-emerald-600 dark:text-emerald-300 space-y-1 mb-2">
                        <li className="flex items-center gap-2">
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Milik selamanya
                        </li>
                        <li className="flex items-center gap-2">
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Download & baca offline
                        </li>
                        <li className="flex items-center gap-2">
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Format PDF, EPUB
                        </li>
                      </ul>
                      <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                        Rp {book.price.toLocaleString("id-ID")}
                      </div>
                    </div>
                  </div>
                </label>

                {/* Subscription Option */}
                <label
                  className={`flex flex-col p-4 rounded-xl cursor-pointer transition-all ${
                    selectedPurchaseType === "subscription"
                      ? "bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/30 dark:to-orange-900/30 border-2 border-amber-400 shadow-lg"
                      : "bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 hover:border-amber-300"
                  }`}
                >
                  <div className="flex items-start gap-3 mb-2">
                    <input
                      type="radio"
                      name="purchase-type"
                      checked={selectedPurchaseType === "subscription"}
                      onChange={() => setSelectedPurchaseType("subscription")}
                      className="w-5 h-5 text-amber-600 dark:text-amber-400 focus:ring-amber-500 cursor-pointer mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <svg
                          className="w-5 h-5 text-amber-600 dark:text-amber-400"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="font-bold text-amber-700 dark:text-amber-400 text-lg">
                          BACA BULANAN
                        </span>
                      </div>
                      <ul className="text-sm text-amber-600 dark:text-amber-300 space-y-1 mb-2">
                        <li className="flex items-center gap-2">
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Akses 30 hari
                        </li>
                        <li className="flex items-center gap-2">
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Baca online saja
                        </li>
                        <li className="flex items-center gap-2">
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Hemat 90%
                        </li>
                      </ul>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-amber-700 dark:text-amber-400">
                          Rp {book.subscription_price.toLocaleString("id-ID")}
                        </span>
                        <span className="text-amber-600 dark:text-amber-300 font-semibold">
                          /bulan
                        </span>
                      </div>
                    </div>
                  </div>
                </label>

                {/* Add to Cart Button */}
                <button 
                  onClick={addToCart}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold py-3 rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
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
                      strokeWidth={2.5}
                      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  <span>Tambah ke Keranjang</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title & Info */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-300">
              {/* Genre Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {book.genre.map((genre) => (
                  <span
                    key={genre}
                    className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-sm font-semibold px-3 py-1.5 rounded-full"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">
                {book.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 md:gap-6 mb-6">
                <div className="text-base md:text-lg">
                  <span className="text-gray-600 dark:text-gray-300">Oleh </span>
                  <span className="font-bold text-gray-900 dark:text-white">
                    {book.author}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {renderStars(book.rating)}
                  <span className="font-bold text-gray-900 dark:text-white">
                    {book.rating.toFixed(1)}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    ({book.total_reviews.toLocaleString("id-ID")} ulasan)
                  </span>
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {book.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm px-3 py-1 rounded-lg"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-300">
              <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                <div className="flex gap-4 md:gap-6 overflow-x-auto pb-2">
                  {[
                    { key: "description" as const, label: "📖 Deskripsi" },
                    { key: "details" as const, label: "📋 Detail Buku" },
                    {
                      key: "reviews" as const,
                      label: `⭐ Ulasan (${book.total_reviews})`,
                    },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`pb-4 px-2 font-bold transition-all relative whitespace-nowrap ${
                        activeTab === tab.key
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                      }`}
                    >
                      {tab.label}
                      {activeTab === tab.key && (
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-full"></div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description Tab */}
              {activeTab === "description" && (
                <div className="prose prose-lg max-w-none">
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                    {book.description}
                  </p>
                </div>
              )}

              {/* Details Tab */}
              {activeTab === "details" && (
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { label: "Penulis", value: book.author, icon: "✍️" },
                    { label: "Penerbit", value: book.publisher, icon: "🏢" },
                    { label: "Bahasa", value: book.language, icon: "🌐" },
                    {
                      label: "Halaman",
                      value: `${book.pages} halaman`,
                      icon: "📄",
                    },
                    { label: "ISBN", value: book.isbn, icon: "🔖" },
                    {
                      label: "Tanggal Terbit",
                      value: new Date(book.published_date).toLocaleDateString(
                        "id-ID",
                        { year: "numeric", month: "long", day: "numeric" }
                      ),
                      icon: "📅",
                    },
                  ].map((detail) => (
                    <div
                      key={detail.label}
                      className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 hover:shadow-md transition-all"
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-xl">{detail.icon}</span>
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                            {detail.label}
                          </p>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {detail.value}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Reviews Tab */}
              {activeTab === "reviews" && (
                <div className="space-y-6">
                  {/* Rating Summary */}
                  <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/30 dark:to-orange-900/30 rounded-xl p-6 border border-amber-200 dark:border-amber-800">
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                      <div className="text-center">
                        <div className="text-5xl font-bold text-amber-600 dark:text-amber-400 mb-2">
                          {book.rating.toFixed(1)}
                        </div>
                        <div className="flex items-center justify-center gap-1 mb-2">
                          {renderStars(book.rating, "w-6 h-6")}
                        </div>
                        <p className="text-sm text-amber-700 dark:text-amber-300 font-medium">
                          {book.total_reviews.toLocaleString("id-ID")} ulasan
                        </p>
                      </div>
                      <div className="flex-1">
                        {[5, 4, 3, 2, 1].map((star) => (
                          <div
                            key={star}
                            className="flex items-center gap-3 mb-2"
                          >
                            <span className="text-sm text-gray-600 dark:text-gray-400 w-8">
                              {star} ⭐
                            </span>
                            <div className="flex-1 bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                              <div
                                className="bg-amber-400 dark:bg-amber-500 h-2 rounded-full"
                                style={{ width: `${Math.random() * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Individual Reviews */}
                  <div className="space-y-4">
                    {book.reviews.map((review) => (
                      <div
                        key={review.id}
                        className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 hover:shadow-lg transition-all"
                      >
                        <div className="flex flex-col sm:flex-row items-start justify-between mb-3 gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white font-bold">
                              {review.user_name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 dark:text-white">
                                {review.user_name}
                              </p>
                              <div className="flex items-center gap-2">
                                {renderStars(review.rating)}
                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                  {review.rating}.0
                                </span>
                              </div>
                            </div>
                          </div>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(review.created_at).toLocaleDateString(
                              "id-ID",
                              { year: "numeric", month: "long", day: "numeric" }
                            )}
                          </span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 mb-3 leading-relaxed">
                          {review.comment}
                        </p>
                        <div className="flex items-center gap-4">
                          <button className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
                              />
                            </svg>
                            <span>Membantu ({review.helpful_count})</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Write Review Button */}
                  <button className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold py-3 rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg flex items-center justify-center gap-2">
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
                        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                      />
                    </svg>
                    <span>Tulis Ulasan</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative bg-white dark:bg-gray-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden transition-colors duration-300">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Preview Buku
              </h3>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <svg
                  className="w-5 h-5 text-gray-500 dark:text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
              <div className="prose prose-lg max-w-none dark:prose-invert">
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  Halaman preview akan menampilkan beberapa halaman awal dari
                  buku ini untuk memberikan gambaran tentang isi dan gaya
                  penulisan.
                </p>
                <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg mb-4">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                    Pembukaan Buku:
                  </h4>
                  <p className="text-gray-700 dark:text-gray-300 italic">
                    "Suatu hari, saya menyadari bahwa kesuksesan bukanlah
                    tentang membuat perubahan besar dalam satu malam.
                    Sebaliknya, itu tentang membuat perubahan kecil yang
                    konsisten setiap hari..."
                  </p>
                </div>
                <p className="text-gray-700 dark:text-gray-300">
                  Untuk membaca lengkap buku ini, silakan pilih opsi pembelian
                  atau berlangganan.
                </p>
              </div>
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              <button
                onClick={() => setShowPreview(false)}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold py-3 rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-all"
              >
                Tutup Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}