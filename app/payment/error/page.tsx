// ============================================
// app/payment/error/page.tsx
// ============================================

'use client';

import { useSearchParams } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';

export default function PaymentErrorPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order_id');
  const { darkMode } = useTheme();

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-50 dark:from-gray-900 dark:via-red-900/20 dark:to-gray-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 text-center">
        <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-red-800 dark:text-red-200 mb-2">
          Pembayaran Gagal
        </h1>
        
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Maaf, terjadi kesalahan dalam proses pembayaran. Silakan coba lagi.
        </p>

        {orderId && (
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600 dark:text-gray-400">Order ID:</p>
            <p className="font-mono text-sm font-semibold text-gray-900 dark:text-white">
              {orderId}
            </p>
          </div>
        )}

        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
          <p className="text-sm text-red-800 dark:text-red-300">
            ⚠️ Tidak ada biaya yang dikenakan pada pesanan yang gagal.
          </p>
        </div>

        <div className="space-y-3">
          <Link 
            href="/checkout"
            className="block w-full bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200"
          >
            Coba Lagi
          </Link>
          <Link 
            href="/"
            className="block w-full border border-red-600 dark:border-red-400 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 font-semibold py-3 px-6 rounded-lg transition-all duration-200"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}