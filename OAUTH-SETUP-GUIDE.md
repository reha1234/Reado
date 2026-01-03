# OAuth Configuration Setup Guide

## 🚀 Quick Setup Checklist

### 1. **Environment Variables (.env.local)**
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_GOOGLE_CLIENT_ID=REMOVED
```

### 2. **Supabase Dashboard Configuration**
1. Buka [Supabase Dashboard](https://supabase.com/dashboard)
2. Pilih project Anda
3. Go to **Authentication** → **Providers**
4. Enable **Google** provider
5. Masukkan **Google Client ID** dan **Client Secret**
6. Tambahkan **Redirect URLs**:
   - `http://localhost:3000/auth/callback` (development)
   - `https://your-domain.com/auth/callback` (production)

### 3. **Google Cloud Console Configuration**
1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Pilih project Anda
3. Go to **APIs & Services** → **Credentials**
4. Click **+ CREATE CREDENTIALS** → **OAuth 2.0 Client ID**
5. **Application type**: Web application
6. **Authorized redirect URIs**:
   - `http://localhost:3000/auth/callback`
   - `https://your-domain.com/auth/callback`
7. Copy **Client ID** dan **Client Secret**
8. Paste ke Supabase Dashboard

## 🔍 Debug Tools

### Access Debug Page
Buka: `http://localhost:3000/debug/oauth`

Debug page akan menampilkan:
- ✅ Environment variables status
- ✅ Supabase connection test
- ✅ Google OAuth availability
- ✅ Configuration checklist
- ✅ Direct links to dashboards

### Console Debugging
Buka browser console (F12) untuk melihat:
- Configuration validation results
- Connection test results
- OAuth flow checkpoints
- Error details

## ⚠️ Common Issues & Solutions

### Issue 1: "Kode verifikasi tidak valid"
**Causes:**
- Browser blocks third-party cookies
- Multiple OAuth attempts
- Session storage cleared

**Solutions:**
- Clear browser cache and cookies
- Enable third-party cookies
- Use incognito window
- Wait 1-2 minutes between attempts

### Issue 2: "redirect_uri_mismatch"
**Causes:**
- Redirect URL tidak terdaftar di Google
- URL typo (http vs https)

**Solutions:**
- Pastikan redirect URL sama di Google dan Supabase
- Gunakan http untuk localhost, https untuk production
- Check untuk trailing slashes

### Issue 3: "invalid_client"
**Causes:**
- Client ID salah
- Client Secret salah
- OAuth tidak enabled

**Solutions:**
- Verify Client ID di Google Console
- Regenerate Client Secret jika perlu
- Enable Google APIs

### Issue 4: Network errors
**Causes:**
- CORS issues
- Firewall blocking
- DNS problems

**Solutions:**
- Check CORS configuration
- Try different network
- Clear DNS cache

## 🛠️ Advanced Configuration

### Custom Domain Setup
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-custom-domain.com
```

Tambahkan ke Google Console:
- `https://your-custom-domain.com/auth/callback`

### Multiple Environments
```env
# Development
NEXT_PUBLIC_SUPABASE_URL=https://dev-project.supabase.co

# Production  
NEXT_PUBLIC_SUPABASE_URL=https://prod-project.supabase.co
```

### Security Best Practices
1. **Environment Variables**: Jangan commit ke Git
2. **HTTPS**: Wajib untuk production
3. **Domain Verification**: Verify domain di Google Console
4. **Rate Limiting**: Implement rate limiting
5. **Error Handling**: Log errors tanpa expose sensitive data

## 📋 Testing Checklist

### Pre-deployment Tests
- [ ] Environment variables set
- [ ] Supabase connection successful
- [ ] Google OAuth accessible
- [ ] Redirect URLs configured
- [ ] CORS settings correct
- [ ] HTTPS certificate valid (production)

### User Flow Tests
- [ ] Login dengan Google berhasil
- [ ] Redirect ke dashboard berhasil
- [ ] Error handling works
- [ ] Logout works
- [ ] Session persistence works

### Browser Compatibility
- [ ] Chrome/Chromium
- [ ] Firefox
- [ ] Safari
- [ ] Edge
- [ ] Mobile browsers

## 🆘 Support & Troubleshooting

### Debug Information Collection
1. Browser console logs
2. Network tab requests
3. Supabase logs
4. Google OAuth logs

### Common Debug Commands
```javascript
// Check environment variables
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log('Google Client ID:', process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

// Test Supabase connection
fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`)
  .then(r => console.log('Supabase status:', r.status));

// Check OAuth flow
localStorage.getItem('supabase.auth.codeVerifier');
```

### When to Contact Support
- Configuration setup complete but still not working
- Intermittent failures
- Security concerns
- Production deployment issues

## 📚 Additional Resources

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Next.js Authentication Guide](https://nextjs.org/docs/authentication)
- [PKCE Specification](https://datatracker.ietf.org/doc/html/rfc7636)
