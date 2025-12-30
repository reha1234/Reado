import { redirect } from "next/navigation";

export default function HomePage() {
  redirect("/products");
}
      {/* Hero Section - Segar seperti daun baru */}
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
                  href="/auth/register"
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

            {/* Ilustrasi Buku dengan Tree Effect */}
            <div className="relative hidden lg:block">
              <div className="relative z-10">
                {/* Floating Books */}
                <div className="absolute top-0 right-0 w-48 h-64 bg-gradient-to-br from-emerald-200 to-emerald-300 rounded-2xl shadow-2xl transform rotate-6 hover:rotate-12 transition-transform"></div>
                <div className="absolute top-12 right-12 w-48 h-64 bg-gradient-to-br from-teal-200 to-teal-300 rounded-2xl shadow-2xl transform -rotate-3 hover:rotate-3 transition-transform"></div>
                <div className="absolute top-24 right-24 w-48 h-64 bg-gradient-to-br from-amber-200 to-amber-300 rounded-2xl shadow-2xl transform rotate-12 hover:rotate-12 transition-transform"></div>
              </div>
              {/* Decorative Elements */}
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-emerald-200 rounded-full blur-3xl opacity-50"></div>
              <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-amber-200 rounded-full blur-3xl opacity-50"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats - Fresh Section */}
      <section className="py-16 bg-white/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { number: "15,000+", label: "E-Book Segar", color: "emerald" },
              { number: "8,000+", label: "Pembaca Aktif", color: "teal" },
              {
                number: "750+",
                label: "Penulis Berpengalaman",
                color: "amber",
              },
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

      {/* Paket Berlangganan - Gradient from Fresh to Mature */}
      <section className="py-20 bg-gradient-to-b from-emerald-50 to-amber-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Paket Membaca Tanpa Batas
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Pilih paket yang sesuai dengan selera bacaan Anda. Dari yang segar
              hingga yang klasik.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Fresh Package */}
            <div className="group relative bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-8 text-white overflow-hidden hover:scale-105 transition-transform shadow-2xl">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
              <div className="relative z-10">
                <div className="inline-block bg-white/20 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold mb-4">
                  FRESH READS
                </div>
                <h3 className="text-3xl font-bold mb-2">Paket Segar</h3>
                <p className="text-emerald-100 mb-6">
                  Buku-buku baru dan trending
                </p>
                <div className="mb-6">
                  <span className="text-5xl font-bold">Rp 45K</span>
                  <span className="text-emerald-100">/30 hari</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {[
                    "Akses 5,000+ buku baru",
                    "Update mingguan",
                    "Rekomendasi personal",
                    "Download offline",
                  ].map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      <svg
                        className="w-5 h-5 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button className="w-full bg-white text-emerald-600 font-bold py-4 rounded-xl hover:bg-emerald-50 transition-all shadow-xl">
                  Pilih Paket
                </button>
              </div>
            </div>

            {/* Premium Package - Most Popular */}
            <div className="group relative bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 rounded-3xl p-8 text-white overflow-hidden scale-105 shadow-2xl border-4 border-amber-300">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-700 to-orange-700 px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                🌟 PALING POPULER
              </div>
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
              <div className="relative z-10 mt-4">
                <div className="inline-block bg-white/20 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold mb-4">
                  PREMIUM ACCESS
                </div>
                <h3 className="text-3xl font-bold mb-2">Paket Premium</h3>
                <p className="text-amber-100 mb-6">Akses penuh semua koleksi</p>
                <div className="mb-6">
                  <span className="text-5xl font-bold">Rp 99K</span>
                  <span className="text-amber-100">/30 hari</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {[
                    "Akses 15,000+ semua buku",
                    "Konten eksklusif",
                    "Audio book premium",
                    "Tanpa iklan",
                    "Download unlimited",
                  ].map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      <svg
                        className="w-5 h-5 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button className="w-full bg-white text-amber-600 font-bold py-4 rounded-xl hover:bg-amber-50 transition-all shadow-xl">
                  Pilih Paket
                </button>
              </div>
            </div>

            {/* Classic Package */}
            <div className="group relative bg-gradient-to-br from-stone-600 to-stone-800 rounded-3xl p-8 text-white overflow-hidden hover:scale-105 transition-transform shadow-2xl">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -mr-20 -mt-20"></div>
              <div className="relative z-10">
                <div className="inline-block bg-white/10 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold mb-4">
                  CLASSIC COLLECTION
                </div>
                <h3 className="text-3xl font-bold mb-2">Paket Klasik</h3>
                <p className="text-stone-300 mb-6">
                  Karya abadi sepanjang masa
                </p>
                <div className="mb-6">
                  <span className="text-5xl font-bold">Rp 55K</span>
                  <span className="text-stone-300">/30 hari</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {[
                    "Akses 3,000+ buku klasik",
                    "Literatur timeless",
                    "Edisi khusus",
                    "Catatan sejarah",
                  ].map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      <svg
                        className="w-5 h-5 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button className="w-full bg-white text-stone-700 font-bold py-4 rounded-xl hover:bg-stone-50 transition-all shadow-xl">
                  Pilih Paket
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Buku Populer - Horizontal Scroll */}
      <section className="py-20 bg-gradient-to-b from-amber-50 to-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-2">
                Buku Populer Minggu Ini
              </h2>
              <p className="text-gray-600">Bacaan favorit pembaca Reado</p>
            </div>
            <Link
              href="/shop"
              className="hidden md:flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-semibold group"
            >
              <span>Lihat Semua</span>
              <svg
                className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </Link>
          </div>

          <div className="overflow-x-auto pb-8 -mx-4 px-4 scrollbar-hide">
            <div className="flex gap-6 w-max">
              {[
                {
                  title: "Atomic Habits",
                  author: "James Clear",
                  price: 89000,
                  cover: "bg-gradient-to-br from-blue-400 to-blue-600",
                  badge: "NEW",
                },
                {
                  title: "Filosofi Teras",
                  author: "Henry Manampiring",
                  price: 79000,
                  cover: "bg-gradient-to-br from-emerald-400 to-teal-600",
                  badge: "TRENDING",
                },
                {
                  title: "Sapiens",
                  author: "Yuval Noah Harari",
                  price: 95000,
                  cover: "bg-gradient-to-br from-orange-400 to-red-500",
                  badge: "BEST SELLER",
                },
                {
                  title: "The Psychology of Money",
                  author: "Morgan Housel",
                  price: 85000,
                  cover: "bg-gradient-to-br from-purple-400 to-pink-600",
                },
                {
                  title: "Bicara Itu Ada Seninya",
                  author: "Oh Su Hyang",
                  price: 69000,
                  cover: "bg-gradient-to-br from-pink-400 to-rose-600",
                },
                {
                  title: "Sebuah Seni Untuk Bersikap Bodo Amat",
                  author: "Mark Manson",
                  price: 75000,
                  cover: "bg-gradient-to-br from-gray-600 to-stone-800",
                  badge: "CLASSIC",
                },
              ].map((book, idx) => (
                <div
                  key={idx}
                  className="group w-48 flex-shrink-0 cursor-pointer"
                >
                  <div className="relative mb-4 overflow-hidden rounded-2xl shadow-xl group-hover:shadow-2xl transition-all">
                    {book.badge && (
                      <div className="absolute top-3 left-3 z-10 bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-full">
                        {book.badge}
                      </div>
                    )}
                    <div
                      className={`aspect-[2/3] ${book.cover} group-hover:scale-110 transition-transform duration-500`}
                    ></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-6">
                      <button className="bg-white text-gray-900 font-semibold px-6 py-2 rounded-full transform translate-y-4 group-hover:translate-y-0 transition-transform">
                        Lihat Detail
                      </button>
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                    {book.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">{book.author}</p>
                  <p className="font-bold text-emerald-600">
                    Rp {book.price.toLocaleString("id-ID")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Re-read Section - Nostalgia */}
      <section className="py-20 bg-gradient-to-br from-stone-100 via-amber-100 to-orange-100 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-amber-600 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-stone-600 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-amber-200 text-amber-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
                <span>📖</span>
                Kenangan Membaca
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                Ulangi Momen
                <br />
                <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                  Membaca Terbaik
                </span>
              </h2>
              <p className="text-xl text-gray-700 leading-relaxed mb-8">
                Seperti mengunjungi pohon tua yang pernah Anda panjat dulu,
                kembalilah ke buku-buku favorit dan temukan makna baru. Setiap
                pembacaan ulang membawa perspektif yang berbeda.
              </p>
              <div className="space-y-4">
                {[
                  {
                    icon: "🔄",
                    text: "Tandai buku favorit untuk dibaca ulang",
                  },
                  { icon: "💭", text: "Catat perubahan pemikiran Anda" },
                  { icon: "🌱", text: "Tumbuh bersama setiap pembacaan" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-4 bg-white/60 backdrop-blur p-4 rounded-xl"
                  >
                    <span className="text-2xl">{item.icon}</span>
                    <p className="text-gray-700 font-medium">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-amber-200 to-orange-200 rounded-3xl p-8 shadow-2xl">
                <div className="bg-white rounded-2xl p-6 mb-4">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-stone-400 to-stone-600 rounded-xl"></div>
                    <div>
                      <h4 className="font-bold text-gray-900">
                        Laskar Pelangi
                      </h4>
                      <p className="text-sm text-gray-600">Andrea Hirata</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 italic mb-3">
                    "Membacanya lagi setelah 5 tahun, saya menemukan makna yang
                    berbeda..."
                  </p>
                  <div className="flex gap-2">
                    <span className="bg-amber-100 text-amber-700 text-xs px-3 py-1 rounded-full">
                      Dibaca 3x
                    </span>
                    <span className="bg-emerald-100 text-emerald-700 text-xs px-3 py-1 rounded-full">
                      Favorit
                    </span>
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl"></div>
                    <div>
                      <h4 className="font-bold text-gray-900">
                        Negeri 5 Menara
                      </h4>
                      <p className="text-sm text-gray-600">A. Fuadi</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 italic mb-3">
                    "Setiap kali membaca, saya teringat masa-masa perjuangan
                    dulu..."
                  </p>
                  <div className="flex gap-2">
                    <span className="bg-amber-100 text-amber-700 text-xs px-3 py-1 rounded-full">
                      Dibaca 5x
                    </span>
                    <span className="bg-purple-100 text-purple-700 text-xs px-3 py-1 rounded-full">
                      Inspirasi
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 bg-gradient-to-br from-stone-700 via-stone-800 to-stone-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-emerald-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-amber-500 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Mulai Perjalanan Membaca Anda Hari Ini
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Bergabunglah dengan ribuan pembaca yang telah menemukan bacaan
            terbaik mereka di Reado
          </p>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-lg px-10 py-5 rounded-2xl hover:from-emerald-600 hover:to-teal-600 transition-all shadow-2xl hover:shadow-emerald-500/50 hover:-translate-y-1"
          >
            <span>Daftar Gratis Sekarang</span>
            <svg
              className="w-6 h-6"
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
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-stone-900 text-gray-300 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl rotate-45 flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-white -rotate-45"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                </div>
                <span className="text-2xl font-bold text-white">Reado</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Platform e-book terpercaya yang tumbuh bersama setiap pembaca
                Indonesia
              </p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Perusahaan</h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link
                    href="/about"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    Tentang Kami
                  </Link>
                </li>
                <li>
                  <Link
                    href="/careers"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    Karir
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blog"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    Blog
                  </Link>
                </li>
                <li>
                  <Link
                    href="/press"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    Press Kit
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Bantuan</h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link
                    href="/faq"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    Hubungi Kami
                  </Link>
                </li>
                <li>
                  <Link
                    href="/how-to-sell"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    Cara Berjualan
                  </Link>
                </li>
                <li>
                  <Link
                    href="/support"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    Dukungan
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Legal</h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link
                    href="/privacy"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    Kebijakan Privasi
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    Syarat & Ketentuan
                  </Link>
                </li>
                <li>
                  <Link
                    href="/refund"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    Pengembalian Dana
                  </Link>
                </li>
                <li>
                  <Link
                    href="/license"
                    className="hover:text-emerald-400 transition-colors"
                  >
                    Lisensi
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-stone-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-400">
              © {new Date().getFullYear()} Reado. Tumbuh bersama setiap halaman.
            </p>
            <div className="flex gap-6">
              <a
                href="#"
                className="text-gray-400 hover:text-emerald-400 transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-emerald-400 transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                </svg>
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-emerald-400 transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
