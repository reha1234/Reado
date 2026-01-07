# Codebase Recovery Plan

## Current Status: Build Failing

### STEP 1: Build Stability - IN PROGRESS

**Issue Found:**
- `app/books/page.tsx` has a syntax error at line 868
- Error: "Unexpected token `div`. Expected jsx identifier"
- The `MobileFilters` component definition may have a parser issue
- **Note:** Linter shows no errors, but build fails - possible parser/TypeScript config issue

**Temporary Workaround:**
- Move `MobileFilters` outside the main component
- Or convert to a separate file

**Other Build Issues Fixed:**
- ✅ `components/books/DefaultBookCover.tsx` - Fixed syntax error (missing parenthesis)
- ✅ `app/api/auth/register/route.ts` - Installed `bcryptjs` package

---

## STEP 2: Supabase Singleton Fix - CRITICAL

### Problem Identified:
**Multiple conflicting Supabase client instances:**

1. `lib/supabase/singleton.ts` - Uses `createClient` from `@supabase/supabase-js` with **localStorage**
2. `contexts/AuthContext.tsx` - Uses `createBrowserClient` from `@supabase/ssr` with **cookies**
3. `lib/supabase/client.ts` - Uses `createBrowserClient` from `@supabase/ssr`
4. `lib/supabase/server.ts` - Uses `createServerClient` from `@supabase/ssr`

**Root Cause:**
- Singleton uses localStorage, AuthContext uses cookies
- These don't sync → "Multiple GoTrueClient instances" warning
- Auth state desync between middleware (cookies) and client (localStorage)

### Fix Required:

**File: `lib/supabase/singleton.ts`**
- DELETE this file entirely
- It conflicts with the cookie-based auth pattern

**File: `lib/supabase.ts`**
- Update to use `createBrowserClient` from `@supabase/ssr` instead of singleton
- OR remove this file if not needed

**Files Using Singleton:**
- Find all imports of `getSupabaseClient` or `lib/supabase/singleton`
- Replace with `createBrowserClient` from `@supabase/ssr`

---

## STEP 3: Auth Single Source of Truth

### Current State:
- Middleware uses `getUser()` ✅ (correct)
- AuthContext uses `getUser()` ✅ (correct)
- But they use different storage backends ❌ (problem)

### Fix:
- Ensure ALL clients use cookie-based storage
- Middleware: Already correct (uses cookies)
- AuthContext: Already correct (uses cookies via `@supabase/ssr`)
- Remove any localStorage-based clients

---

## STEP 4: Hydration & Icon Fix

### Current CSS:
- `app/globals.css` has icon scaling fixes
- But icons still render incorrectly

### Likely Cause:
- Hydration mismatch in className values
- Server renders one className, client renders another
- CSS not applied on first paint

### Fix:
- Ensure server and client render identical markup
- Check for conditional className based on `mounted` state
- Ensure CSS loads before first paint (already in layout.tsx)

---

## STEP 5: Admin → User Data Connection

### Current State:
- `app/admin/inventory/page.tsx` - Uses `mockEbooks` array
- `app/books/page.tsx` - Uses `sampleBooks` array  
- `app/cart/page.tsx` - Uses mock cart items
- `app/wishlist/page.tsx` - Uses localStorage (needs DB connection)

### Required Changes:

**1. Admin Inventory Page:**
- Remove `mockEbooks` array
- Connect to Supabase `ebooks` table
- CRUD operations should write to real DB

**2. Books Page:**
- Remove `sampleBooks` array
- Fetch from Supabase `ebooks` table where `status = 'active'`
- Use `createBrowserClient` for client-side fetch

**3. Cart Page:**
- Remove mock cart fallback
- Use `CartService` which should connect to Supabase `cart` table
- Verify `lib/services/cart.service.ts` uses real DB

**4. Wishlist Page:**
- Connect to Supabase `wishlist` table (if exists)
- Or use `user_ebooks` table with a wishlist flag

---

## Execution Order (STRICT):

1. ✅ Fix build errors (in progress - books/page.tsx syntax issue)
2. ⏳ Remove Supabase singleton, standardize on `@supabase/ssr`
3. ⏳ Verify auth uses single source (cookies via middleware)
4. ⏳ Fix hydration mismatches
5. ⏳ Connect admin CRUD to real DB
6. ⏳ Replace all mock data with Supabase queries

---

## Files to Modify:

### Critical (Build & Auth):
1. `app/books/page.tsx` - Fix syntax error
2. `lib/supabase/singleton.ts` - DELETE
3. `lib/supabase.ts` - Update to use `@supabase/ssr`
4. All files importing singleton - Update imports

### Data Connection:
5. `app/admin/inventory/page.tsx` - Connect to Supabase
6. `app/books/page.tsx` - Replace mock data with Supabase query
7. `app/cart/page.tsx` - Remove mock fallback, use real DB
8. `app/wishlist/page.tsx` - Connect to Supabase

### Hydration:
9. `components/layout/Navbar.tsx` - Ensure consistent server/client render
10. `app/globals.css` - Verify icon CSS is applied correctly

---

## Next Steps After Stability:

1. Test auth flow end-to-end
2. Verify admin CRUD reflects in user pages
3. Test checkout flow with real data
4. Performance optimization (after stability confirmed)

