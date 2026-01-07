// lib/services/bookService.ts
import { supabase } from "../supabase/client";

export interface Book {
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
}

export class BookService {
  // Get all books
  static async getAllBooks(): Promise<Book[]> {
    const { data, error } = await supabase
      .from("ebooks")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching books:", error);
      return [];
    }

    return data as Book[];
  }

  // Get single book by ID
  static async getBookById(id: string): Promise<Book | null> {
    const { data, error } = await supabase
      .from("ebooks")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching book:", error);
      return null;
    }

    return data as Book;
  }

  // Get books by category
  static async getBooksByCategory(category: string): Promise<Book[]> {
    const { data, error } = await supabase
      .from("ebooks")
      .select("*")
      .eq("category", category)
      .order("rating", { ascending: false })
      .limit(10);

    if (error) {
      console.error("Error fetching books by category:", error);
      return [];
    }

    return data as Book[];
  }

  // Get bestsellers
  static async getBestsellers(limit = 10): Promise<Book[]> {
    const { data, error } = await supabase
      .from("ebooks")
      .select("*")
      .eq("is_bestseller", true)
      .order("total_sales", { ascending: false })
      .limit(limit);

    return data || [];
  }

  // Get new releases
  static async getNewReleases(limit = 10): Promise<Book[]> {
    const { data, error } = await supabase
      .from("ebooks")
      .select("*")
      .eq("is_new", true)
      .order("created_at", { ascending: false })
      .limit(limit);

    return data || [];
  }
}
