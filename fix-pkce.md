# Fix PKCE Error - Disable PKCE in Supabase

## Step 1: Disable PKCE in Supabase Dashboard

1. Buka Supabase Dashboard
2. Authentication → Settings
3. Scroll ke "Security" section
4. Uncheck "Enable PKCE for SSO"
5. Save changes

## Step 2: Restart Server
```bash
# Stop server (Ctrl+C)
npm run dev
```

## Step 3: Test Google OAuth
1. Buka http://localhost:3000/auth/register
2. Klik "Daftar dengan Google"
3. Seharusnya berhasil tanpa PKCE error

## Alternative: Use Email Register
Jika Google OAuth masih bermasalah:
1. Gunakan email register dulu
2. Test basic auth flow
3. Fix Google OAuth nanti

## Why PKCE Error Happens
PKCE (Proof Key for Code Exchange) membutuhkan:
- Code verifier disimpan saat login
- Code verifier digunakan saat callback
- Server dan client harus sync

Di development, sering terjadi mismatch karena:
- Client-side storage tidak accessible di server
- Cookie/session issues
- Browser redirect problems

## Current Status
- ✅ Email register sudah diperbaiki (dark mode support)
- ✅ Error handling sudah diperbaiki
- ✅ Auth flow sudah diperbaiki
- ❌ Google OAuth masih PKCE error

## Next Steps
1. Disable PKCE di Supabase
2. Test Google OAuth
3. Jika berhasil, selesai!
4. Jika masih error, fokus ke email register dulu
