# OAuth Configuration Verification Checklist

## 🔍 Step 1: Environment Variables

### Check .env.local file:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_GOOGLE_CLIENT_ID=REMOVED
```

### Verification:
- [ ] Supabase URL dimulai dengan https://
- [ ] Supabase URL tidak ada trailing slash
- [ ] Anon key valid (bukan placeholder)
- [ ] Google Client ID valid (bukan placeholder)

## 🔍 Step 2: Google Cloud Console Configuration

### 1. Buka Google Cloud Console
- URL: https://console.cloud.google.com/
- Pilih project yang benar

### 2. APIs & Services → Credentials
- [ ] OAuth 2.0 Client ID sudah dibuat
- [ ] Application type: "Web application"
- [ ] Authorized redirect URIs:
  - [ ] `http://localhost:3000/auth/callback`
  - [ ] `https://your-domain.com/auth/callback` (jika ada)

### 3. Copy Credentials:
- [ ] Client ID (format: xxxxxxxx-xxxxxxxx.apps.googleusercontent.com)
- [ ] Client Secret (jangan di-expose di client-side)

## 🔍 Step 3: Supabase Dashboard Configuration

### 1. Buka Supabase Dashboard
- URL: https://supabase.com/dashboard
- Pilih project yang benar

### 2. Authentication → Providers
- [ ] Google provider enabled
- [ ] Google Client ID terisi (dari Google Cloud Console)
- [ ] Google Client Secret terisi
- [ ] Redirect URLs:
  - [ ] `http://localhost:3000/auth/callback`
  - [ ] `https://your-domain.com/auth/callback` (jika ada)

### 3. Site URL dan Redirect URLs:
- [ ] Site URL: `http://localhost:3000` (development)
- [ ] Site URL: `https://your-domain.com` (production)

## 🔍 Step 4: Next.js Application Configuration

### 1. Middleware Check
File: `middleware/middleware.ts`
- [ ] Menggunakan `createServerClient` bukan `createMiddlewareClient`
- [ ] Cookie handling benar
- [ ] Route protection benar

### 2. Callback Route Check
File: `app/auth/callback/route.ts`
- [ ] Menggunakan `createServerClient`
- [ ] Cookie handling sama dengan middleware
- [ ] Error handling lengkap

### 3. Login/Register Pages Check
- [ ] OAuth configuration benar
- [ ] Redirect URL benar
- [ ] Error handling ada

## 🔍 Step 5: Common Configuration Mistakes

### ❌ Common Errors:
1. **Redirect URL mismatch**
   - Google: `http://localhost:3000/auth/callback`
   - Supabase: `http://localhost:3000/auth/callback` (harus sama persis)

2. **Wrong Client ID**
   - Menggunakan Client Secret sebagai Client ID
   - Menggunakan Client ID dari project lain

3. **Missing Environment Variables**
   - Lupa restart server setelah mengubah .env.local
   - Salah nama variable

4. **CORS Issues**
   - Site URL tidak sesuai
   - Redirect URLs tidak terdaftar

## 🔍 Step 6: Quick Verification Commands

### Check Environment Variables:
```bash
# Di terminal development server
echo "Supabase URL: $NEXT_PUBLIC_SUPABASE_URL"
echo "Google Client ID: $NEXT_PUBLIC_GOOGLE_CLIENT_ID"
```

### Test Google OAuth Endpoint:
```bash
# Test di browser
https://accounts.google.com/.well-known/openid_configuration
```

### Test Supabase Connection:
```bash
# Test di browser
https://your-project.supabase.co/rest/v1/
```

## 🔍 Step 7: Debug Information Collection

### Browser Console:
- [ ] Tidak ada environment variable errors
- [ ] Tidak ada CORS errors
- [ ] OAuth initiation berhasil

### Network Tab:
- [ ] Request ke Google OAuth berhasil
- [ ] Redirect terjadi dengan benar
- [ ] Callback URL diakses

### Server Logs:
- [ ] Middleware debug info
- [ ] Callback route logs
- [ ] Error messages jelas

## 🚀 Step 8: Test Sequence

### 1. Restart Development Server:
```bash
# Stop server (Ctrl+C)
npm run dev
```

### 2. Clear Browser Data:
- Clear cache, cookies, local storage
- Restart browser

### 3. Test OAuth Flow:
1. Buka `http://localhost:3000/auth/login`
2. Click "Login with Google"
3. Monitor console dan network tab
4. Check redirect behavior

## 📝 Most Likely Issues:

1. **Redirect URL mismatch** (90% cases)
2. **Wrong Client ID** (5% cases)
3. **Environment variables** (3% cases)
4. **Network issues** (2% cases)

## 🆘 If Still Not Working:

### Recreate OAuth Client:
1. Delete existing OAuth client di Google Cloud Console
2. Create baru dengan redirect URL yang benar
3. Update Supabase dengan Client ID baru
4. Restart server

### Alternative Approach:
1. Gunakan implicit flow (less secure)
2. Test dengan Google OAuth playground
3. Contact Google Support untuk account issues

---

## ✅ Success Criteria:

- [ ] OAuth initiation tanpa error
- [ ] Redirect ke Google consent screen
- [ ] User bisa authorize aplikasi
- [ ] Redirect kembali ke callback URL
- [ ] Session terbuat dengan benar
- [ ] Redirect ke dashboard berhasil

Check setiap item dalam checklist ini dan pastikan semuanya benar!
