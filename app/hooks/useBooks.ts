// hooks/useBooks.ts
import { useEffect, useState } from "react";
import { BookService, type Book } from "@/lib/services/bookService";

export const useBooks = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await BookService.getAllBooks();
      setBooks(data);
    } catch (err) {
      setError("Gagal memuat data buku");
      console.error("Error fetching books:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  return {
    books,
    loading,
    error,
    refresh: fetchBooks,
  };
};

// Hook untuk buku spesifik
export const useBook = (id?: string) => {
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBook = async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError(null);
      const data = await BookService.getBookById(id);
      setBook(data);
    } catch (err) {
      setError("Gagal memuat detail buku");
      console.error("Error fetching book:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBook();
  }, [id]);

  return {
    book,
    loading,
    error,
    refresh: fetchBook,
  };
};
