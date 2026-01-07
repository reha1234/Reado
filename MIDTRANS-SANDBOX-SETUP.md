# Midtrans Sandbox Setup Guide

This guide will help you configure Midtrans payment integration in sandbox mode for testing.

## 📋 Prerequisites

1. A Midtrans account (sign up at https://midtrans.com/)
2. Access to your project's environment variables

## 🔧 Step 1: Get Sandbox Credentials

1. Log in to your Midtrans Dashboard: https://dashboard.sandbox.midtrans.com/
2. Go to **Settings** → **Access Keys**
3. Copy the following credentials:
   - **Server Key** (Server-side, keep this secret!)
   - **Client Key** (Client-side, safe to expose in frontend)

## 🔐 Step 2: Configure Environment Variables

Create or update your `.env.local` file in the project root with the following variables:

```env
# Midtrans Configuration (Sandbox Mode)
MIDTRANS_IS_PRODUCTION=false
NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=false
MIDTRANS_SERVER_KEY=REMOVED
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=your-sandbox-client-key-here

# Site URL (required for payment callbacks)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Important Notes:

- **MIDTRANS_IS_PRODUCTION**: Set to `false` for sandbox mode (or leave unset - defaults to false)
- **NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION**: Set to `false` for sandbox mode (used by client-side code)
- **MIDTRANS_SERVER_KEY**: Your sandbox Server Key (NEVER commit this to version control)
- **NEXT_PUBLIC_MIDTRANS_CLIENT_KEY**: Your sandbox Client Key (safe to expose)
- **NEXT_PUBLIC_SITE_URL**: Your site URL (use `http://localhost:3000` for local development)

## 🧪 Step 3: Test Payment Flow

### Sandbox Test Cards

For testing credit card payments, use these test cards:

**Successful Payment:**
- Card Number: `4811 1111 1111 1114`
- CVV: Any 3 digits (e.g., `123`)
- Expiry: Any future date (e.g., `12/25`)

**Failed Payment:**
- Card Number: `4911 1111 1111 1113`

### Other Payment Methods

- **Virtual Account**: Use any account number (sandbox will simulate successful payment)
- **E-Wallet (GoPay, OVO, etc.)**: Use sandbox credentials
- **QRIS**: Use sandbox QR codes

## ✅ Step 4: Verify Configuration

After setting up your environment variables:

1. Restart your Next.js development server:
   ```bash
   npm run dev
   ```

2. Check the console logs for warnings:
   - If you see: `⚠️ MIDTRANS_SERVER_KEY is not set` → Your Server Key is missing
   - If you see: `⚠️ NEXT_PUBLIC_MIDTRANS_CLIENT_KEY is not set` → Your Client Key is missing

3. Test a payment flow:
   - Add items to cart
   - Go to checkout
   - Complete a test payment

## 🚀 Production Setup

When you're ready for production:

1. Get production credentials from: https://dashboard.midtrans.com/
2. Update your environment variables:
   ```env
   MIDTRANS_IS_PRODUCTION=true
   NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=true
   MIDTRANS_SERVER_KEY=REMOVED
   NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=your-production-client-key
   NEXT_PUBLIC_SITE_URL=https://yourdomain.com
   ```

## 📚 Additional Resources

- Midtrans Documentation: https://docs.midtrans.com/
- Sandbox Dashboard: https://dashboard.sandbox.midtrans.com/
- Production Dashboard: https://dashboard.midtrans.com/

## 🔍 Troubleshooting

### Payment page not loading
- Check that `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` is set correctly
- Verify the script is loading from the correct URL (sandbox vs production)
- Check browser console for JavaScript errors

### Payment creation fails
- Verify `MIDTRANS_SERVER_KEY` is set correctly
- Check server logs for detailed error messages
- Ensure all required environment variables are present

### Callbacks not working
- Verify `NEXT_PUBLIC_SITE_URL` matches your current domain
- Check that callback URLs are accessible
- Review Midtrans dashboard for webhook delivery status


