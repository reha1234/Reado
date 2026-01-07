# 📚 Panduan Seed Mock Data

## Cara Menjalankan Seed Data

### Opsi 1: Via Dashboard (Paling Mudah)
1. Login ke aplikasi
2. Buka halaman `/dashboard`
3. Klik tombol **"Tambahkan Mock Data"** (muncul jika belum ada data)
4. Data akan otomatis ditambahkan

### Opsi 2: Via API Route
1. Login ke aplikasi terlebih dahulu
2. Buka browser console (F12)
3. Jalankan:
```javascript
fetch('/api/mock-data/seed', { method: 'POST' })
  .then(r => r.json())
  .then(console.log)
```

### Opsi 3: Via Command Line (Advanced)

#### Langkah 1: Dapatkan User ID
```bash
npm run get-users
```

Atau ambil dari Supabase Dashboard:
- Buka Supabase Dashboard > Authentication > Users
- Copy User ID

#### Langkah 2: Jalankan Seed
```bash
npm run seed <user-id>
```

Contoh:
```bash
npm run seed 123e4567-e89b-12d3-a456-426614174000
```

## Data yang Akan Ditambahkan

### E-books (3 buku):
1. **Atomic Habits** (Beli) - Rp 89.000
2. **Filosofi Teras** (Langganan) - Rp 7.900/bulan
3. **The Psychology of Money** (Beli) - Rp 95.000

### Transaksi:
- **Order Number**: `A12026010413453362EirNJUB3ID`
- **Status**: `PAID` (completed)
- **Total**: Rp 191.900

### Statistik Dashboard:
- **E-Book Dimiliki**: 3
- **Total Pembelian**: 1
- **Total Pengeluaran**: Rp 191.900

## Troubleshooting

### Error: "No users found"
**Solusi**: 
1. Register user baru di `/auth/register`
2. Atau gunakan user ID yang sudah ada

### Error: "Missing Supabase credentials"
**Solusi**: 
1. Pastikan file `.env.local` ada
2. Pastikan berisi:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-key (optional, untuk list users)
   ```

### Error: "Could not find column"
**Solusi**: 
Script sudah diperbaiki untuk tidak menggunakan kolom yang tidak ada:
- ❌ `author_id` (tidak digunakan)
- ❌ `published` (tidak digunakan)
- ✅ Hanya menggunakan kolom yang ada di database

## Catatan

- Script akan otomatis membuat ebooks jika belum ada
- Jika purchase sudah ada, akan dihapus dan dibuat ulang
- Data akan muncul di dashboard setelah seed selesai

