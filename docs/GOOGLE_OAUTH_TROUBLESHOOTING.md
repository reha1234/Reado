# 🔍 Google OAuth Troubleshooting Guide

## 📋 Prerequisites Checklist

### 1. Environment Variables
Buat file `.env.local` di root project:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2. Supabase Configuration

#### A. Enable Google Provider
1. Buka Supabase Dashboard
2. Go to **Authentication > Providers**
3. Enable **Google** provider
4. Masukkan **Google Client ID** dan **Google Client Secret**

#### B. Configure Redirect URLs
Tambahkan URL berikut di Google OAuth app:
```
Development: http://localhost:3000/auth/callback
Production: https://yourdomain.com/auth/callback
```

#### C. Supabase Redirect URLs
Di Supabase Dashboard > Authentication > URL Configuration:
```
http://localhost:3000/auth/callback
https://yourdomain.com/auth/callback
```

## 🛠️ Common Issues & Solutions

### Issue 1: "redirect_uri_mismatch"
**Error:** `{"error":"redirect_uri_mismatch","error_description":"The redirect_uri is mandatory"}`

**Solution:**
1. Pastikan redirect URL di Google OAuth app sama dengan yang di Supabase
2. Check environment variables sudah benar
3. Restart development server

### Issue 2: "Invalid client_id"
**Error:** `{"error":"invalid_client","error_description":"Invalid client identifier"}`

**Solution:**
1. Verify Google Client ID di Supabase
2. Pastikan Google OAuth app aktif
3. Check environment variables

### Issue 3: CORS Error
**Error:** CORS policy error di browser console

**Solution:**
1. Pastikan redirect URL terdaftar di Google OAuth app
2. Check domain configuration di Supabase

### Issue 4: "No code provided"
**Error:** Callback URL tidak menerima code parameter

**Solution:**
1. Check route handler di `app/auth/callback/routes.ts`
2. Pastikan middleware tidak memblock request
3. Verify redirect URL configuration

## 🔧 Debug Steps

### 1. Check Environment
```bash
# Check if environment variables are set
echo $NEXT_PUBLIC_SUPABASE_URL
echo $NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### 2. Test OAuth Flow
1. Open browser developer tools
2. Go to login page
3. Click "Masuk dengan Google"
4. Check console for debug output

### 3. Verify Callback
1. Setelah Google redirect, check URL parameters
2. Should contain `code` parameter
3. Check network tab for callback request

### 4. Database Check
```sql
-- Check if users table exists
SELECT * FROM information_schema.tables 
WHERE table_name = 'users';

-- Check user profile
SELECT * FROM users WHERE email = 'your_email@gmail.com';
```

## 📱 Testing Checklist

### Development Mode
- [ ] Environment variables set
- [ ] Google OAuth app configured
- [ ] Redirect URLs added
- [ ] Callback handler working
- [ ] User profile created in database

### Production Mode
- [ ] HTTPS domain configured
- [ ] Production redirect URLs
- [ ] SSL certificate valid
- [ ] Environment variables deployed

## 🚀 Quick Fix Script

```bash
# 1. Reset environment
rm -rf .next
npm run dev

# 2. Clear browser cache
# Open developer tools > Application > Storage > Clear site data

# 3. Test with incognito mode
# Open incognito window and test OAuth flow
```

## 📞 Support

If issues persist:
1. Check browser console for errors
2. Verify Supabase logs
3. Test with different Google account
4. Check network connectivity

## 🔗 Useful Links

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Google OAuth Setup](https://developers.google.com/identity/protocols/oauth2)
- [Next.js Auth Helpers](https://supabase.com/docs/guides/auth/auth-helpers/nextjs)
