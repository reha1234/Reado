// app/my-library/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import Image from 'next/image';

interface UserEbook {
  id: string;
  ebooks: {
    id: string;
    title: string;
    author: string;
    cover_image: string;
    file_url: string;
    description: string;
  };
  granted_at: string;
}

export default function MyLibraryPage() {
  const { darkMode } = useTheme();
  const [ebooks, setEbooks] = useState<UserEbook[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClientComponentClient();

  useEffect(() => {
    loadMyEbooks();
  }, []);

  const loadMyEbooks = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push('/login?redirect=/my-library');
      return;
    }

    const { data, error } = await supabase
      .from('user_ebooks')
      .select(`
        id,
        granted_at,
        ebooks:ebook_id (
          id,
          title,
          author,
          cover_image,
          file_url,
          description
        )
      `)
      .eq('user_id', session.user.id)
      .order('granted_at', { ascending: false });

    if (error) {
      console.error('Error loading ebooks:', error);
    } else {
      setEbooks(data || []);
    }
    setLoading(false);
  };

  const handleDownload = (fileUrl: string, title: string) => {
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = `${title}.pdf`;
    link.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-green-900/20 dark:to-gray-900 flex items-center justify-center">
        <div className="text-green-600 dark:text-green-400">Memuat perpustakaan...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-green-900/20 dark:to-gray-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-green-900 dark:text-green-100 mb-8">
          Perpustakaan Saya
        </h1>

        {ebooks.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 text-center">
            <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
              Perpustakaan Anda Masih Kosong
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Mulai eksplorasi dan beli e-book favorit Anda!
            </p>
            <button
              onClick={() => router.push('/')}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200"
            >
              Jelajahi E-book
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {ebooks.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300"
              >
                <div className="relative h-64">
                  <Image
                    src={item.ebooks.cover_image || '/placeholder-book.jpg'}
                    alt={item.ebooks.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2">
                    {item.ebooks.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {item.ebooks.author}
                  </p>
                  <div className="space-y-2">
                    <button
                      onClick={() => router.push(`/read/${item.ebooks.id}`)}
                      className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-200"
                    >
                      Baca Sekarang
                    </button>
                    <button
                      onClick={() => handleDownload(item.ebooks.file_url, item.ebooks.title)}
                      className="w-full border border-green-600 dark:border-green-400 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 font-semibold py-2 px-4 rounded-lg transition-all duration-200"
                    >
                      Download PDF
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

