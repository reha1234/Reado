import Link from "next/link";
import Navbar from "@/components/layout/Navbar";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100">
      <Navbar showSearch={false} showHero={false} minimal={true} />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-100/50 via-transparent to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                Bacaan Segar Setiap Hari
              </div>
              <h1 className="text-5xl md:text-7xl font-bold leading-tight">
                <span className="bg-gradient-to-br from-emerald-700 via-teal-600 to-emerald-800 bg-clip-text text-transparent">
                  Tumbuh
                </span>
                <br />
                <span className="text-gray-800">Bersama</span>
                <br />
                <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                  Setiap Halaman
                </span>
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed max-w-lg">
                Seperti pohon yang terus tumbuh, setiap buku membawa Anda ke
                tingkat pemahaman yang lebih dalam. Mulai perjalanan membaca
                Anda hari ini.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/products"
                  className="group relative inline-flex items-center justify-center gap-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-lg px-8 py-4 rounded-2xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-xl shadow-emerald-200 hover:shadow-2xl hover:-translate-y-1"
                >
                  <span>Mulai Membaca</span>
                  <svg
                    className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </Link>
                <Link
                  href="/auth/login"
                  className="inline-flex items-center justify-center gap-3 bg-white text-emerald-700 font-bold text-lg px-8 py-4 rounded-2xl border-2 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50 transition-all"
                >
                  <span>Sudah Punya Akun</span>
                </Link>
              </div>
            </div>

            {/* Ilustrasi Buku */}
            <div className="relative hidden lg:block">
              <div className="relative z-10">
                <div className="absolute top-0 right-0 w-48 h-64 bg-gradient-to-br from-emerald-200 to-emerald-300 rounded-2xl shadow-2xl transform rotate-6 hover:rotate-12 transition-transform"></div>
                <div className="absolute top-12 right-12 w-48 h-64 bg-gradient-to-br from-teal-200 to-teal-300 rounded-2xl shadow-2xl transform -rotate-3 hover:rotate-3 transition-transform"></div>
                <div className="absolute top-24 right-24 w-48 h-64 bg-gradient-to-br from-amber-200 to-amber-300 rounded-2xl shadow-2xl transform rotate-12 hover:rotate-12 transition-transform"></div>
              </div>
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-emerald-200 rounded-full blur-3xl opacity-50"></div>
              <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-amber-200 rounded-full blur-3xl opacity-50"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { number: "15,000+", label: "E-Book Segar", color: "emerald" },
              { number: "8,000+", label: "Pembaca Aktif", color: "teal" },
              { number: "750+", label: "Penulis Berpengalaman", color: "amber" },
              { number: "100+", label: "Kategori Lengkap", color: "orange" },
            ].map((stat, idx) => (
              <div
                key={idx}
                className="text-center p-6 rounded-2xl bg-gradient-to-br from-white to-gray-50 border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-2"
              >
                <div
                  className={`text-4xl md:text-5xl font-bold bg-gradient-to-br ${
                    stat.color === "emerald"
                      ? "from-emerald-600 to-emerald-700"
                      : stat.color === "teal"
                      ? "from-teal-600 to-teal-700"
                      : stat.color === "amber"
                      ? "from-amber-600 to-amber-700"
                      : "from-orange-600 to-orange-700"
                  } bg-clip-text text-transparent mb-2`}
                >
                  {stat.number}
                </div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
