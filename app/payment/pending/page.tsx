// ============================================
// app/payment/pending/page.tsx
// ============================================

'use client';

import { useSearchParams } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';

export default function PaymentPendingPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order_id');
  const { darkMode } = useTheme();

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-amber-50 dark:from-gray-900 dark:via-yellow-900/20 dark:to-gray-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 text-center">
        <div className="w-20 h-20 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-yellow-800 dark:text-yellow-200 mb-2">
          Pembayaran Tertunda
        </h1>
        
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Pembayaran Anda sedang diproses. Kami akan mengirim notifikasi setelah pembayaran dikonfirmasi.
        </p>

        {orderId && (
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600 dark:text-gray-400">Order ID:</p>
            <p className="font-mono text-sm font-semibold text-gray-900 dark:text-white">
              {orderId}
            </p>
          </div>
        )}

        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
          <p className="text-sm text-yellow-800 dark:text-yellow-300">
            💡 Jangan lupa selesaikan pembayaran Anda sesuai instruksi yang diberikan.
          </p>
        </div>

        <div className="space-y-3">
          <Link 
            href="/orders"
            className="block w-full bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200"
          >
            Lihat Status Pesanan
          </Link>
          <Link 
            href="/"
            className="block w-full border border-yellow-600 dark:border-yellow-400 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 font-semibold py-3 px-6 rounded-lg transition-all duration-200"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

