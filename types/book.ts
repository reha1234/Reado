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
  reviews?: Review[];
}

export interface Review {
  id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
  helpful_count: number;
}

export type FilterType = "all" | "publisher" | "genre" | "author";
export type SortType =
  | "popular"
  | "newest"
  | "price-low"
  | "price-high"
  | "rating";
