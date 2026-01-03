export default function AuthLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-amber-50 to-stone-100 flex items-center justify-center">
      <div className="text-center">
        <div className="w-20 h-20 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Memproses Autentikasi
        </h2>
        <p className="text-gray-600">Mohon tunggu sebentar...</p>
      </div>
    </div>
  );
}
