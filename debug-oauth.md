# Test Google OAuth Configuration

## 1. Test Email Register First
Buka http://localhost:3000/auth/register
Coba register dengan email biasa untuk memastikan:
- Supabase connection OK
- Database operations OK
- Auth flow basic berfungsi

## 2. Check Supabase Dashboard
Buka Supabase Dashboard → Authentication → Providers → Google
Pastikan:
- ✅ Google provider enabled
- ✅ Client ID: 248246262502-4v5ktff1bn5itbpo7ur7p63cc4io0v8s.apps.googleusercontent.com
- ✅ Client Secret: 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
- ✅ Redirect URL: http://localhost:3000/auth/callback

## 3. Test Google OAuth dengan Debug
Buka browser console dan coba Google register:
Harus muncul:
- "Google register button clicked!"
- "Starting Google OAuth..."
- "Redirect URL: http://localhost:3000/auth/callback?next=/dashboard&source=register"
- "OAuth response: { data: {...}, error: null }"

## 4. Alternative Solutions
Jika masih tidak berfungsi:
- Disable Google provider di Supabase
- Enable kembali
- Update Client ID & Secret
- Test dengan Google OAuth playground

## 5. Check Environment Variables
NEXT_PUBLIC_SUPABASE_URL=https://epmzalmpqpylycuauhha.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVwbXphbW1wcXB5bHljdWF1aGhhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5NTY0NzQsImV4cCI6MjA4MjUzMjQ3NH0.0di9WWjSh7-6qPxBY0mxYsgYYeg6Qx2J6oA4ksJavgM
NEXT_PUBLIC_GOOGLE_CLIENT_ID=REMOVED
GOOGLE_CLIENT_SECRET=REMOVED
