# Error Handling Documentation - Login System

## Error Types & Messages

### 1. OAuth Errors (Google Login)
| Error Code | User Message | Description |
|------------|--------------|-------------|
| `access_denied` | "Akses ditolak. Pastikan Anda mengizinkan akses Google." | User menolak akses Google |
| `invalid_request` | "Permintaan tidak valid. Silakan coba lagi." | Request format tidak valid |
| `unauthorized_client` | "Klien tidak diotorisasi. Hubungi support." | Client tidak terdaftar |
| `unsupported_response_type` | "Tipe respons tidak didukung." | Response type tidak valid |
| `invalid_scope` | "Scope tidak valid." | Permission scope tidak valid |
| `server_error` | "Server error. Silakan coba lagi." | Server Google error |
| `temporarily_unavailable` | "Layanan sementara tidak tersedia." | Layanan Google down |

### 2. Supabase Auth Errors
| Error Pattern | User Message | Description |
|---------------|--------------|-------------|
| `code challenge` | "Sesi login telah kedaluwarsa. Silakan coba login lagi." | PKCE challenge expired |
| `code verifier` | "Kode verifikasi tidak valid. Silakan coba login lagi." | PKCE verifier invalid |
| `invalid code` | "Kode autentikasi tidak valid. Silakan coba login lagi." | Auth code invalid |
| `expired` | "Kode autentikasi telah kedaluwarsa. Silakan coba login lagi." | Code expired |
| `refresh token` | "Token refresh tidak valid. Silakan coba login lagi." | Refresh token issue |
| `network` | "Masalah koneksi jaringan. Periksa internet Anda dan coba lagi." | Network connectivity |
| `timeout` | "Request timeout. Silakan coba lagi." | Request timeout |

### 3. Email/Password Login Errors
| Error Pattern | User Message | Description |
|---------------|--------------|-------------|
| `Invalid login credentials` | "Email atau password salah" | Kredensial tidak cocok |
| `Email not confirmed` | "Email belum dikonfirmasi. Silakan cek email Anda" | Email belum diverifikasi |
| `rate limit` | "Terlalu banyak percobaan login. Coba lagi nanti" | Rate limit exceeded |

### 4. General System Errors
| Error Code | User Message | Description |
|------------|--------------|-------------|
| `no_auth_code` | "Kode autentikasi tidak ditemukan. Silakan login kembali." | Tidak ada auth code |
| `session_not_found` | "Sesi tidak ditemukan. Silakan login kembali." | Session tidak ada |
| `Internal server error` | "Terjadi kesalahan server. Silakan coba lagi." | Server error |

## Debug Information

### Console Logs
- `=== AUTH CALLBACK TRIGGERED ===` - Callback dipanggil
- `OAuth error: [error] [description]` - OAuth error details
- `Auth callback error: [error]` - Supabase auth error details
- `Exchanging code for session...` - Proses exchange code
- `Session exchange successful` - Exchange berhasil
- `User authenticated: [email]` - User berhasil login

### URL Parameters
- `?error=[error_code]` - Error code dari callback
- `?message=[encoded_message]` - Custom message
- `?redirect=[url]` - Redirect target setelah login
- `?guest_cart=true` - Indikator checkout dari guest cart

## Troubleshooting Steps

### For Users:
1. **Cek koneksi internet** - Pastikan WiFi/data stabil
2. **Clear browser cache** - Hapus cache dan cookies
3. **Izinkan popup** - Pastikan popup diizinkan untuk Google OAuth
4. **Coba lagi** - Refresh dan coba login kembali
5. **Hubungi support** - Jika error berlanjut

### For Developers:
1. **Cek console logs** - Lihat error details di browser console
2. **Verify environment variables** - Pastikan Supabase URL dan key benar
3. **Check redirect URLs** - Pastikan redirect URL terdaftar di Supabase
4. **Test OAuth flow** - Verifikasi Google OAuth configuration
5. **Monitor network** - Cek network requests di DevTools

## Implementation Details

### Files Modified:
1. `/app/auth/callback/route.ts` - Enhanced error mapping
2. `/app/auth/login/page.tsx` - URL parameter handling
3. `/app/auth/register/page.tsx` - Consistent error handling

### Error Flow:
1. OAuth/Supabase error → Callback handler
2. Map error → User-friendly message  
3. Redirect to login with error parameter
4. Login page reads URL parameter
5. Display error message to user
6. Clear URL parameters after display

### Best Practices:
- Always log original error for debugging
- Provide actionable error messages
- Clear URL parameters after displaying errors
- Handle network and timeout errors gracefully
- Provide retry mechanisms for transient errors
