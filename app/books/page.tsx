"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/contexts/ThemeContext";
import { useRouter } from "next/navigation";
import { useScaleFix } from "@/app/hooks/useScaleFix";
import { useAuth } from "@/contexts/AuthContext";
import { CartService, CartItem } from "@/lib/services/cart.service";
import DefaultBookCover from "@/components/books/DefaultBookCover";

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
  is_bestseller: boolean;
  is_new: boolean;
  description: string;
  published_date: string;
  isbn: string;
  reviews?: Review[];
}

interface Review {
  id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
  helpful_count: number;
}

type FilterType = "all" | "publisher" | "genre" | "author";
type SortType = "popular" | "newest" | "price-low" | "price-high" | "rating";

export default function BooksPage() {
  const { darkMode } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  // Fix untuk icon scaling issue
  useScaleFix();
  const [books, setBooks] = useState<Book[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortType>("popular");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500000]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Data buku lengkap yang sama dengan detail page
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
      description:
        "Buku tentang bagaimana membangun kebiasaan baik dan menghilangkan kebiasaan buruk dengan metode yang terbukti secara ilmiah.",
      published_date: "2018-10-16",
      isbn: "978-602-452-698-6",
      reviews: [
        {
          id: "1",
          user_name: "Budi Santoso",
          rating: 5,
          comment:
            "Buku yang sangat bagus! Mengubah perspektif saya tentang membangun kebiasaan. Highly recommended!",
          created_at: "2024-12-15",
          helpful_count: 234,
        },
        {
          id: "2",
          user_name: "Siti Nurhaliza",
          rating: 5,
          comment:
            "Praktis dan mudah dipahami. Sudah mulai menerapkan beberapa tips dari buku ini dan hasilnya luar biasa.",
          created_at: "2024-12-10",
          helpful_count: 189,
        },
        {
          id: "3",
          user_name: "Ahmad Wijaya",
          rating: 4,
          comment:
            "Buku yang bagus, tapi beberapa bagian terasa repetitif. Overall tetap worth it untuk dibaca.",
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
      description:
        "Tujuh kebiasaan orang yang sangat efektif untuk mencapai kesuksesan dalam hidup dan karir.",
      published_date: "2019-03-15",
      isbn: "978-602-03-2894-5",
      reviews: [
        {
          id: "1",
          user_name: "Rina Wijaya",
          rating: 5,
          comment:
            "Buku wajib baca untuk siapa saja yang ingin meningkatkan produktivitas.",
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
      description:
        "Perjalanan sejarah umat manusia dari zaman batu hingga revolusi teknologi abad ke-21.",
      published_date: "2017-05-01",
      isbn: "978-602-424-416-3",
      reviews: [
        {
          id: "1",
          user_name: "Diana Putri",
          rating: 5,
          comment:
            "Buku yang mengubah cara pandang saya tentang sejarah manusia.",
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
      description:
        "Pelajaran penting tentang uang, investasi, dan pengambilan keputusan keuangan.",
      published_date: "2021-03-01",
      isbn: "978-623-227-514-8",
      reviews: [
        {
          id: "1",
          user_name: "Budi Kurniawan",
          rating: 5,
          comment:
            "Wajib baca untuk siapa saja yang ingin mengelola keuangan dengan bijak.",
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
      description:
        "Kisah perjuangan sekelompok anak miskin di Belitung yang bersekolah dengan fasilitas terbatas namun penuh semangat.",
      published_date: "2005-08-01",
      isbn: "979-3062-79-7",
      reviews: [
        {
          id: "1",
          user_name: "Siti Aminah",
          rating: 5,
          comment:
            "Novel Indonesia terbaik yang pernah saya baca! Sangat menginspirasi.",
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
      description:
        "Pengalaman seorang psikiater di kamp konsentrasi Nazi dan penemuannya tentang makna hidup.",
      published_date: "2006-06-01",
      isbn: "978-080-701-427-1",
      reviews: [
        {
          id: "1",
          user_name: "Ahmad Fauzi",
          rating: 5,
          comment:
            "Buku yang sangat mendalam dan mengubah perspektif tentang hidup.",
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
      description:
        "Strategi untuk bekerja dengan fokus penuh di dunia yang penuh gangguan.",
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
      description:
        "Pendekatan kontra-intuitif untuk menjalani kehidupan yang baik.",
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
      description:
        "Perbedaan pola pikir orang kaya dan orang miskin dalam mengelola uang.",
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
      description:
        "Kisah pengembaraan seorang gembala Andalusia mencari harta karun di piramida Mesir.",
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
      description:
        "Eksplorasi tentang dua sistem yang mengatur cara kita berpikir dan membuat keputusan.",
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
          comment:
            "Ide-ide menarik tentang produktivitas dan lifestyle design.",
          created_at: "2024-09-28",
          helpful_count: 92,
        },
      ],
    },
  ];

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    setLoading(true);
    try {
      // Load from database (only published books)
      const { data: dbBooks, error } = await supabase
        .from('ebooks')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading books from database:', error);
        // Fallback to sample books
        setBooks(sampleBooks);
        setFilteredBooks(sampleBooks);
      } else if (dbBooks && dbBooks.length > 0) {
        // Map database books to Book interface
        const mappedBooks: Book[] = dbBooks.map((ebook: any) => ({
          id: ebook.id,
          title: ebook.title,
          author: ebook.author,
          publisher: ebook.publisher || '',
          price: ebook.price || 0,
          subscription_price: ebook.subscription_price || 0,
          cover_url: ebook.cover_url || ebook.cover_image || 'bg-gradient-to-br from-gray-400 to-gray-600',
          rating: 0,
          total_reviews: 0,
          genre: ebook.genre || ebook.tags || [],
          tags: ebook.tags || [],
          pages: ebook.pages || 0,
          language: ebook.language || 'Bahasa Indonesia',
          is_bestseller: false,
          is_new: new Date(ebook.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          description: ebook.description || '',
          published_date: ebook.published_date || ebook.created_at,
          isbn: ebook.isbn || '',
        }));
        setBooks(mappedBooks);
        setFilteredBooks(mappedBooks);
      } else {
        // No books in database, use sample books
        setBooks(sampleBooks);
        setFilteredBooks(sampleBooks);
      }
    } catch (error) {
      console.error('Error loading books:', error);
      // Fallback to sample books
      setBooks(sampleBooks);
      setFilteredBooks(sampleBooks);
    } finally {
      setLoading(false);
    }
  };

  // Load wishlist and cart
  useEffect(() => {
    loadCart();
    loadWishlist();

    // Listen for cart updates from other pages
    const handleCartUpdate = () => {
      loadCart();
    };

    // Listen for wishlist updates from other pages
    const handleWishlistUpdate = () => {
      loadWishlist();
    };

    window.addEventListener("cartUpdated", handleCartUpdate);
    window.addEventListener("wishlistUpdated", handleWishlistUpdate);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
      window.removeEventListener("wishlistUpdated", handleWishlistUpdate);
    };
  }, [user]);

  const loadCart = async () => {
    try {
      const cart = await CartService.getCart(user?.id);
      setCartItems(cart);
    } catch (error) {
      console.error("Error loading cart:", error);
      setCartItems([]);
    }
  };

  const loadWishlist = async () => {
    if (typeof window !== "undefined") {
      try {
        const savedWishlist = JSON.parse(
          localStorage.getItem("wishlist") || "[]"
        ) as string[];
        setWishlist(savedWishlist);
      } catch (error) {
        console.error("Error loading wishlist:", error);
        setWishlist([]);
      }
    }
  };

  // Get unique values for filters
  const publishers = Array.from(new Set(books.map((b) => b.publisher)));
  const genres = Array.from(new Set(books.flatMap((b) => b.genre)));
  const authors = Array.from(new Set(books.map((b) => b.author)));

  // Filter and search logic - DIPANGGIL OTOMATIS
  useEffect(() => {
    let result = [...books];

    // Search - lebih sensitif dan mencari di semua bagian teks
    if (searchQuery.trim()) {
      const searchTerms = searchQuery
        .toLowerCase()
        .split(" ")
        .filter((term) => term.length > 0);

      result = result.filter((book) => {
        // Gabungkan semua field yang bisa dicari
        const searchableText = [
          book.title,
          book.author,
          book.publisher,
          book.description,
          ...book.genre,
          ...book.tags,
          book.isbn,
        ]
          .join(" ")
          .toLowerCase();

        // Cari semua search terms - harus match semua terms untuk hasil yang lebih akurat
        return searchTerms.every((term) => searchableText.includes(term));
      });
    }

    // Active filters
    if (selectedFilters.length > 0 && activeFilter !== "all") {
      result = result.filter((book) => {
        if (activeFilter === "publisher")
          return selectedFilters.includes(book.publisher);
        if (activeFilter === "genre")
          return book.genre.some((g) => selectedFilters.includes(g));
        if (activeFilter === "author")
          return selectedFilters.includes(book.author);
        return true;
      });
    }

    // Price range
    result = result.filter(
      (book) => book.price >= priceRange[0] && book.price <= priceRange[1]
    );

    // Sorting
    switch (sortBy) {
      case "newest":
        result = result.sort((a, b) => (b.is_new ? 1 : 0) - (a.is_new ? 1 : 0));
        break;
      case "price-low":
        result = result.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        result = result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result = result.sort((a, b) => b.rating - a.rating);
        break;
      case "popular":
      default:
        result = result.sort((a, b) => b.total_reviews - a.total_reviews);
        break;
    }

    setFilteredBooks(result);
  }, [searchQuery, selectedFilters, activeFilter, sortBy, priceRange, books]);

  const toggleFilter = (value: string) => {
    setSelectedFilters((prev) =>
      prev.includes(value) ? prev.filter((f) => f !== value) : [...prev, value]
    );
  };

  const toggleWishlist = (bookId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    // Validate input
    if (!bookId) {
      console.error("toggleWishlist: bookId is undefined or null");
      return;
    }

    console.log("toggleWishlist called with bookId:", bookId);

    // Get current wishlist from localStorage to ensure consistency
    const currentWishlist =
      typeof window !== "undefined"
        ? (JSON.parse(localStorage.getItem("wishlist") || "[]") as string[])
        : wishlist;

    console.log("Current wishlist:", currentWishlist);

    // Remove duplicates and check if book exists
    const uniqueWishlist = Array.from(new Set(currentWishlist));
    const exists = uniqueWishlist.includes(bookId);

    console.log("Book exists in wishlist:", exists);

    // Toggle book in wishlist
    const newWishlist = exists
      ? uniqueWishlist.filter((id) => id !== bookId)
      : [...uniqueWishlist, bookId];

    console.log("New wishlist:", newWishlist);

    setWishlist(newWishlist);

    // Save to localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem("wishlist", JSON.stringify(newWishlist));
      console.log("Saved to localStorage");

      // Trigger navbar update
      window.dispatchEvent(new Event("wishlistUpdated"));
      console.log("Dispatched wishlistUpdated event");
    }
  };

  const toggleCart = async (book: Book, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Check if book is already in cart
    const existingItem = cartItems.find(item => item.ebook_id === book.id);
    
    if (existingItem) {
      // Remove from cart
      const updatedCart = cartItems.filter(item => item.ebook_id !== book.id);
      setCartItems(updatedCart);
      
      // Save to localStorage or Supabase
      if (user) {
        // Remove from Supabase
        const supabase = await import('@supabase/ssr').then(m => m.createBrowserClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        ));
        await supabase.from('cart').delete().eq('user_id', user.id).eq('ebook_id', book.id);
      } else {
        // Save to localStorage
        localStorage.setItem("cart", JSON.stringify(updatedCart));
      }
    } else {
      // Add to cart with full details
      const newItem: CartItem = {
        id: `${book.id}_${Date.now()}`,
        ebook_id: book.id,
        title: book.title,
        author: book.author,
        cover_url: book.cover_url,
        price: book.price,
        subscription_price: book.subscription_price,
        purchase_type: "buy",
        quantity: 1,
      };
      
      const updatedCart = [...cartItems, newItem];
      setCartItems(updatedCart);
      
      // Save to localStorage or Supabase
      if (user) {
        // Save to Supabase
        const supabase = await import('@supabase/ssr').then(m => m.createBrowserClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        ));
        await supabase.from('cart').insert({
          user_id: user.id,
          ebook_id: book.id,
          quantity: 1,
          purchase_type: 'buy',
        });
      } else {
        // Save to localStorage
        localStorage.setItem("cart", JSON.stringify(updatedCart));
      }
    }
    
    // Trigger navbar update
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const handleBookClick = (bookId: string) => {
    router.push(`/books/${bookId}`);
  };

  const clearFilters = () => {
    setSelectedFilters([]);
    setActiveFilter("all");
    setPriceRange([0, 500000]);
    setSearchQuery("");
  };

  const getFilterOptions = () => {
    if (activeFilter === "publisher") return publishers;
    if (activeFilter === "genre") return genres;
    if (activeFilter === "author") return authors;
    return [];
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <svg
            key={i}
            className={`w-4 h-4 ${
              i < Math.floor(rating) ? "text-yellow-400" : "text-gray-300"
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
        <span className="ml-1 text-sm text-gray-600">{rating.toFixed(1)}</span>
      </div>
    );
  };

  // Mobile Filters Modal dengan filter otomatis
  const MobileFilters = () => {
    return (
      <div className="fixed inset-0 z-50 lg:hidden">
        <div
          className="absolute inset-0 bg-black/50"
          onClick={() => setShowMobileFilters(false)}
        ></div>
        <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white/95 backdrop-blur-xl p-6 overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              Filter & Urutkan
            </h2>
            <button
              onClick={() => setShowMobileFilters(false)}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <svg
                className="w-6 h-6 text-gray-500"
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

          <div className="space-y-6">
            {/* Search Bar */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Cari Buku</h3>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Judul, penulis, genre..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 focus:ring-2 transition-all text-sm font-medium placeholder-gray-500 bg-white text-gray-900 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                />
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </div>

            {/* Filter Categories */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">
                Filter Berdasarkan
              </h3>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {(["all", "publisher", "genre", "author"] as FilterType[]).map(
                  (filter) => (
                    <button
                      key={filter}
                      onClick={() => {
                        setActiveFilter(filter);
                        if (filter === "all") {
                          setSelectedFilters([]);
                        }
                      }}
                      className={`px-4 py-2 rounded-xl whitespace-nowrap transition-colors ${
                        activeFilter === filter
                          ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {filter === "all" && "Semua"}
                      {filter === "publisher" && "Penerbit"}
                      {filter === "genre" && "Genre"}
                      {filter === "author" && "Penulis"}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Filter Options */}
            {getFilterOptions().length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900">
                    Pilihan{" "}
                    {activeFilter === "publisher"
                      ? "Penerbit"
                      : activeFilter === "genre"
                      ? "Genre"
                      : "Penulis"}
                  </h3>
                  <button
                    onClick={() => setSelectedFilters([])}
                    className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                  >
                    Hapus semua
                  </button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {getFilterOptions().map((option) => (
                    <label
                      key={option}
                      className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedFilters.includes(option)}
                        onChange={() => toggleFilter(option)}
                        className="w-5 h-5 text-emerald-600 rounded"
                      />
                      <span className="text-gray-700">{option}</span>
                      <span className="ml-auto text-sm text-gray-500">
                        (
                        {
                          books.filter((b) => {
                            if (activeFilter === "publisher")
                              return b.publisher === option;
                            if (activeFilter === "genre")
                              return b.genre.includes(option);
                            if (activeFilter === "author")
                              return b.author === option;
                            return false;
                          }).length
                        }
                        )
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Price Range dengan update otomatis */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900">Rentang Harga</h3>
                <span className="text-sm font-medium text-emerald-600">
                  Rp {priceRange[0].toLocaleString("id-ID")} - Rp{" "}
                  {priceRange[1].toLocaleString("id-ID")}
                </span>
              </div>
              <div className="px-2 space-y-4">
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">
                    Minimum
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="500000"
                    step="10000"
                    value={priceRange[0]}
                    onChange={(e) =>
                      setPriceRange([parseInt(e.target.value), priceRange[1]])
                    }
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Rp 0</span>
                    <span>Rp {priceRange[0].toLocaleString("id-ID")}</span>
                    <span>Rp 500.000</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">
                    Maksimum
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="500000"
                    step="10000"
                    value={priceRange[1]}
                    onChange={(e) =>
                      setPriceRange([priceRange[0], parseInt(e.target.value)])
                    }
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Rp 0</span>
                    <span>Rp {priceRange[1].toLocaleString("id-ID")}</span>
                    <span>Rp 500.000</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sort Options */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">
                Urutkan Berdasarkan
              </h3>
              <div className="space-y-2">
                {(
                  [
                    "popular",
                    "newest",
                    "price-low",
                    "price-high",
                    "rating",
                  ] as SortType[]
                ).map((sort) => (
                  <button
                    key={sort}
                    onClick={() => {
                      setSortBy(sort);
                      setShowMobileFilters(false);
                    }}
                    className={`w-full text-left p-3 rounded-xl transition-colors ${
                      sortBy === sort
                        ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {sort === "popular" && "🔥 Terpopuler"}
                    {sort === "newest" && "✨ Terbaru"}
                    {sort === "price-low" && "💰 Termurah"}
                    {sort === "price-high" && "💎 Termahal"}
                    {sort === "rating" && "⭐ Rating Tertinggi"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200 flex gap-3">
            <button
              onClick={() => setShowMobileFilters(false)}
              className="flex-1 py-3 px-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
            >
              Tutup
            </button>
            <button
              onClick={() => {
                clearFilters();
                setShowMobileFilters(false);
              }}
              className="flex-1 py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all"
            >
              Reset Semua
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`min-h-screen ${
        darkMode
          ? "bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900"
          : "bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100"
      }`}
    >
      {/* Hero Section dengan efek blur */}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Filters - Desktop dengan filter otomatis */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <div
              className={`bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 p-4 sticky top-6 ${
                darkMode ? "bg-stone-800/90 border-stone-700" : ""
              }`}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900">
                  Pencarian & Filter
                </h2>
                <button
                  onClick={clearFilters}
                  className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                >
                  Reset semua
                </button>
              </div>

              {/* Search Bar */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Cari Buku</h3>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Judul, penulis, genre..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 focus:ring-2 transition-all text-sm font-medium placeholder-${
                      darkMode ? "text-stone-400" : "text-gray-500"
                    } ${
                      darkMode
                        ? "bg-stone-800/50 text-stone-100 border-stone-600 focus:border-stone-500 focus:ring-stone-500"
                        : "bg-white text-gray-900 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                    }`}
                  />
                  <svg
                    className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${
                      darkMode ? "text-stone-400" : "text-gray-400"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
              </div>

              {/* Filter Categories */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">
                  Filter Berdasarkan
                </h3>
                <div className="flex flex-col gap-2">
                  {(
                    ["all", "publisher", "genre", "author"] as FilterType[]
                  ).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => {
                        setActiveFilter(filter);
                        if (filter === "all") {
                          setSelectedFilters([]);
                        }
                      }}
                      className={`px-4 py-2.5 text-left rounded-xl transition-colors ${
                        activeFilter === filter
                          ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {filter === "all" && "Semua Buku"}
                      {filter === "publisher" && "Penerbit"}
                      {filter === "genre" && "Genre"}
                      {filter === "author" && "Penulis"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Filter Options */}
              {getFilterOptions().length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900">
                      {activeFilter === "publisher"
                        ? "Penerbit"
                        : activeFilter === "genre"
                        ? "Genre"
                        : "Penulis"}
                    </h3>
                    <button
                      onClick={() => setSelectedFilters([])}
                      className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                    >
                      Hapus
                    </button>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {getFilterOptions().map((option) => (
                      <label
                        key={option}
                        className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedFilters.includes(option)}
                          onChange={() => toggleFilter(option)}
                          className="w-4 h-4 text-emerald-600 rounded"
                        />
                        <span className="text-sm text-gray-700">{option}</span>
                        <span className="ml-auto text-xs text-gray-500">
                          (
                          {
                            books.filter((b) => {
                              if (activeFilter === "publisher")
                                return b.publisher === option;
                              if (activeFilter === "genre")
                                return b.genre.includes(option);
                              if (activeFilter === "author")
                                return b.author === option;
                              return false;
                            }).length
                          }
                          )
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Range dengan update otomatis */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900">Rentang Harga</h3>
                  <span className="text-sm font-medium text-emerald-600">
                    Rp {priceRange[0].toLocaleString("id-ID")} - Rp{" "}
                    {priceRange[1].toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-600 mb-1 block">
                      Minimum
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="500000"
                      step="10000"
                      value={priceRange[0]}
                      onChange={(e) =>
                        setPriceRange([parseInt(e.target.value), priceRange[1]])
                      }
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Rp 0</span>
                      <span>Rp {priceRange[0].toLocaleString("id-ID")}</span>
                      <span>Rp 500.000</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600 mb-1 block">
                      Maksimum
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="500000"
                      step="10000"
                      value={priceRange[1]}
                      onChange={(e) =>
                        setPriceRange([priceRange[0], parseInt(e.target.value)])
                      }
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Rp 0</span>
                      <span>Rp {priceRange[1].toLocaleString("id-ID")}</span>
                      <span>Rp 500.000</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Filters Modal */}
          {showMobileFilters && <MobileFilters />}

          {/* Mobile Search Bar */}
          <div className="lg:hidden mb-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Cari judul buku, penulis, genre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-12 pr-4 py-4 rounded-2xl border-2 focus:ring-2 transition-all text-lg font-medium placeholder-${
                  darkMode ? "text-stone-400" : "text-gray-500"
                } ${
                  darkMode
                    ? "bg-stone-800/50 backdrop-blur-lg text-stone-100 border-stone-600 focus:border-stone-500 focus:ring-stone-500"
                    : "bg-white/80 backdrop-blur-lg text-gray-900 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                }`}
              />
              <svg
                className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
                  darkMode ? "text-stone-400" : "text-gray-400"
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>

          {/* Mobile Filter Button */}
          <div className="lg:hidden">
            <button
              onClick={() => setShowMobileFilters(true)}
              className={`w-full backdrop-blur-xl rounded-2xl shadow-lg border ${
                darkMode
                  ? "bg-stone-800/80 border-stone-700 text-stone-100"
                  : "bg-white/80 border-white/50 text-gray-900"
              } p-4 flex items-center justify-between font-semibold mb-4`}
            >
              <span className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-emerald-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                  />
                </svg>
                Filter & Urutkan
              </span>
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
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Toolbar dengan jumlah hasil */}
            <div
              className={`bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 p-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                darkMode ? "bg-stone-800/90 border-stone-700" : ""
              }`}
            >
              <div className="flex items-center gap-4">
                <span
                  className={`text-sm ${
                    darkMode ? "text-stone-300" : "text-gray-600"
                  }`}
                >
                  Menampilkan{" "}
                  <span
                    className={`font-bold ${
                      darkMode ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {filteredBooks.length}
                  </span>{" "}
                  dari{" "}
                  <span
                    className={`font-bold ${
                      darkMode ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {books.length}
                  </span>{" "}
                  buku
                </span>
                {(selectedFilters.length > 0 ||
                  priceRange[0] > 0 ||
                  priceRange[1] < 500000 ||
                  searchQuery) && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
                  >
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
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                    Reset filter
                  </button>
                )}
              </div>
              <div className="flex items-center gap-4 w-full sm:w-auto">
                {/* Sort Dropdown */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortType)}
                  className={`flex-1 sm:flex-initial px-4 py-2.5 border-2 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium text-sm ${
                    darkMode
                      ? "bg-stone-800 border-stone-600 text-stone-100"
                      : "bg-white border-gray-200 text-gray-900"
                  }`}
                >
                  <option value="popular">🔥 Terpopuler</option>
                  <option value="newest">✨ Terbaru</option>
                  <option value="price-low">💰 Termurah</option>
                  <option value="price-high">💎 Termahal</option>
                  <option value="rating">⭐ Rating Tertinggi</option>
                </select>

                {/* View Mode Toggle */}
                <div
                  className={`hidden sm:flex items-center gap-2 p-1 rounded-xl ${
                    darkMode ? "bg-stone-700" : "bg-gray-100"
                  }`}
                >
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 rounded-lg transition-all ${
                      viewMode === "grid"
                        ? `shadow-md text-emerald-600 ${
                            darkMode ? "bg-stone-600" : "bg-white"
                          }`
                        : "text-gray-500"
                    }`}
                  >
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 rounded-lg transition-all ${
                      viewMode === "list"
                        ? `shadow-md text-emerald-600 ${
                            darkMode ? "bg-stone-600" : "bg-white"
                          }`
                        : "text-gray-500"
                    }`}
                  >
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className={`backdrop-blur-xl rounded-3xl shadow-lg border p-4 animate-pulse ${
                      darkMode
                        ? "bg-stone-800/80 border-stone-700"
                        : "bg-white/80 border-white/50"
                    }`}
                  >
                    <div
                      className={`aspect-[3/4] rounded-2xl mb-4 ${
                        darkMode ? "bg-stone-700" : "bg-gray-200"
                      }`}
                    ></div>
                    <div
                      className={`h-4 rounded mb-2 ${
                        darkMode ? "bg-stone-700" : "bg-gray-200"
                      }`}
                    ></div>
                    <div
                      className={`h-3 rounded mb-3 ${
                        darkMode ? "bg-stone-700" : "bg-gray-200"
                      }`}
                    ></div>
                    <div
                      className={`h-6 rounded mb-4 ${
                        darkMode ? "bg-stone-700" : "bg-gray-200"
                      }`}
                    ></div>
                    <div
                      className={`h-10 rounded-xl ${
                        darkMode ? "bg-stone-700" : "bg-gray-200"
                      }`}
                    ></div>
                  </div>
                ))}
              </div>
            ) : (
              /* Books Grid/List View */
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    : "space-y-6"
                }
              >
                {filteredBooks.length > 0 ? (
                  filteredBooks.map((book) => (
                    <div
                      key={book.id}
                      onClick={() => handleBookClick(book.id)}
                      className={`backdrop-blur-xl rounded-3xl shadow-lg border overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 cursor-pointer ${
                        viewMode === "list" ? "flex flex-col md:flex-row" : ""
                      } ${
                        darkMode
                          ? "bg-stone-800/80 border-stone-700"
                          : "bg-white/80 border-white/50"
                      }`}
                    >
                      {/* Cover */}
                      <div
                        className={`relative ${
                          viewMode === "list"
                            ? "md:w-48 md:flex-shrink-0 aspect-[3/4]"
                            : "aspect-[3/4]"
                        }`}
                      >
                        {(book as any).cover_image ? (
                          <img
                            src={(book as any).cover_image}
                            alt={book.title}
                            className="w-full h-full object-cover rounded-xl"
                          />
                        ) : (
                          <DefaultBookCover
                            title={book.title}
                            author={book.author}
                            className="w-full h-full rounded-xl"
                            size={viewMode === "list" ? "sm" : "md"}
                          />
                        )}

                        {/* Action Buttons on Cover */}
                        <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
                          <button
                            onClick={(e) => toggleWishlist(book.id, e)}
                            className={`p-2 rounded-full transition-all shadow-lg ${
                              wishlist.includes(book.id)
                                ? "bg-red-500 text-white"
                                : "bg-white/90 backdrop-blur text-gray-600 hover:bg-white"
                            }`}
                            title="Tambah ke wishlist"
                          >
                            <svg
                              className="w-5 h-5"
                              fill={
                                wishlist.includes(book.id)
                                  ? "currentColor"
                                  : "none"
                              }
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
                          <button
                            onClick={(e) => toggleCart(book, e)}
                            className={`p-2 rounded-full transition-all shadow-lg ${
                              cartItems.some(item => item.ebook_id === book.id)
                                ? "bg-emerald-600 text-white"
                                : "bg-white/90 backdrop-blur text-gray-600 hover:bg-white"
                            }`}
                            title={cartItems.some(item => item.ebook_id === book.id) ? "Hapus dari keranjang" : "Tambah ke keranjang"}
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
                                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                              />
                            </svg>
                          </button>
                        </div>

                        {/* Badges */}
                        {book.is_bestseller && (
                          <div className="absolute top-3 left-3 z-10 bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-full">
                            BESTSELLER
                          </div>
                        )}
                        {book.is_new && (
                          <div className="absolute bottom-3 left-3 z-10 bg-emerald-400 text-emerald-900 text-xs font-bold px-3 py-1 rounded-full">
                            BARU
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div
                        className={`p-4 flex-1 ${
                          darkMode ? "text-stone-100" : "text-gray-900"
                        }`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <h3
                            className={`text-lg font-bold line-clamp-2 ${
                              darkMode ? "text-stone-100" : "text-gray-900"
                            }`}
                          >
                            {book.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2 mb-4">
                          {renderStars(book.rating)}
                          <span className="text-sm text-gray-500">
                            ({book.total_reviews})
                          </span>
                        </div>

                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                          {book.author}
                        </p>

                        <div className="flex flex-wrap gap-1 mb-3">
                          {book.genre.slice(0, 2).map((g, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                            >
                              {g}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <div
                              className={`text-lg font-bold ${
                                darkMode
                                  ? "text-emerald-400"
                                  : "text-emerald-600"
                              }`}
                            >
                              Rp {book.price.toLocaleString("id-ID")}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full text-center py-12">
                    <div
                      className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
                        darkMode ? "bg-stone-700" : "bg-gray-100"
                      }`}
                    >
                      <svg
                        className={`w-10 h-10 ${
                          darkMode ? "text-stone-400" : "text-gray-400"
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <h3
                      className={`text-xl font-bold mb-2 ${
                        darkMode ? "text-stone-100" : "text-gray-900"
                      }`}
                    >
                      Buku Tidak Ditemukan
                    </h3>
                    <p
                      className={`mb-6 ${
                        darkMode ? "text-stone-300" : "text-gray-600"
                      }`}
                    >
                      Tidak ada buku yang sesuai dengan pencarian atau filter
                      Anda.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
