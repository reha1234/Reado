import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
// Use service role key if available, otherwise anon key (less permissions)
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials!');
  console.log('   Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

interface EbookData {
  title: string;
  author: string;
  publisher?: string;
  price: number;
  subscription_price: number;
  cover_url: string;
  description: string;
  category?: string;
  tags?: string[];
}

async function seedEbooks() {
  console.log('🌱 Starting seed process...');

  // Define ebook data - only fields that exist in database
  // Removed: published, author_id (don't exist in database)
  const ebookData: EbookData[] = [
    {
      title: "Atomic Habits",
      author: "James Clear",
      publisher: "Gramedia Pustaka Utama",
      price: 89000,
      subscription_price: 8900,
      cover_url: "bg-gradient-to-br from-blue-400 to-blue-600",
      description: "Buku tentang bagaimana membangun kebiasaan baik dan menghilangkan kebiasaan buruk dengan metode yang terbukti secara ilmiah.",
      category: "Pengembangan Diri",
      tags: ["Kebiasaan", "Produktivitas", "Mindset"],
    },
    {
      title: "Filosofi Teras",
      author: "Henry Manampiring",
      publisher: "Penerbit Buku Kompas",
      price: 79000,
      subscription_price: 7900,
      cover_url: "bg-gradient-to-br from-emerald-400 to-teal-600",
      description: "Filsafat Stoikisme untuk kehidupan modern.",
      category: "Filsafat",
      tags: ["Stoikisme", "Filsafat", "Pengembangan Diri"],
    },
    {
      title: "The Psychology of Money",
      author: "Morgan Housel",
      publisher: "Penerbit Bhuana Ilmu Populer",
      price: 95000,
      subscription_price: 9500,
      cover_url: "bg-gradient-to-br from-purple-400 to-pink-600",
      description: "Pelajaran penting tentang uang, investasi, dan pengambilan keputusan keuangan.",
      category: "Keuangan",
      tags: ["Uang", "Kekayaan", "Perilaku"],
    },
  ];

  const ebookMap: Record<string, any> = {};

  // Check existing ebooks
  for (const ebook of ebookData) {
    const { data: existing, error } = await supabase
      .from('ebooks')
      .select('id, title, price, subscription_price')
      .ilike('title', ebook.title)
      .limit(1)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      console.error(`Error checking ebook ${ebook.title}:`, error);
    }

    if (existing) {
      ebookMap[ebook.title] = existing;
      console.log(`✓ Found existing: ${ebook.title}`);
    }
  }

  // Create missing ebooks
  for (const ebook of ebookData) {
    if (!ebookMap[ebook.title]) {
      // Build insert object with only fields that exist in database
      // Removed: published, author_id (don't exist in database)
      const insertData: any = {
        title: ebook.title,
        author: ebook.author,
        price: ebook.price,
        subscription_price: ebook.subscription_price,
        cover_url: ebook.cover_url,
        description: ebook.description,
      };

      // Add optional fields if they exist
      if (ebook.publisher) insertData.publisher = ebook.publisher;
      if (ebook.category) insertData.category = ebook.category;
      if (ebook.tags && Array.isArray(ebook.tags)) insertData.tags = ebook.tags;

      const { data: newEbook, error: insertError } = await supabase
        .from('ebooks')
        .insert(insertData)
        .select()
        .single();

      if (insertError) {
        console.error(`❌ Error creating ${ebook.title}:`, insertError);
        // Try without optional fields
        const minimalData = {
          title: ebook.title,
          author: ebook.author,
          price: ebook.price,
          subscription_price: ebook.subscription_price,
          cover_url: ebook.cover_url,
          description: ebook.description,
        };
        
        const { data: retryEbook, error: retryError } = await supabase
          .from('ebooks')
          .insert(minimalData)
          .select()
          .single();

        if (retryError) {
          console.error(`❌ Retry failed for ${ebook.title}:`, retryError);
        } else if (retryEbook) {
          ebookMap[ebook.title] = retryEbook;
          console.log(`✓ Created (minimal): ${ebook.title}`);
        }
      } else if (newEbook) {
        ebookMap[ebook.title] = newEbook;
        console.log(`✓ Created: ${ebook.title}`);
      }
    }
  }

  return ebookMap;
}

async function seedMockData(userId: string) {
  try {
    console.log(`\n📚 Seeding mock data for user: ${userId}\n`);

    // Step 1: Seed ebooks
    const ebookMap = await seedEbooks();

    const atomicHabitsId = ebookMap["Atomic Habits"]?.id;
    const filosofiTerasId = ebookMap["Filosofi Teras"]?.id;
    const psychologyMoneyId = ebookMap["The Psychology of Money"]?.id;

    if (!atomicHabitsId || !filosofiTerasId || !psychologyMoneyId) {
      console.error('❌ Failed to get all ebook IDs');
      console.log('Ebook map:', ebookMap);
      return;
    }

    console.log('\n📦 Creating purchase...');

    // Step 2: Calculate total
    const total =
      ebookMap["Atomic Habits"].price +
      ebookMap["Filosofi Teras"].subscription_price +
      ebookMap["The Psychology of Money"].price;

    // Step 3: Create purchase
    const orderNumber = "A12026010413453362EirNJUB3ID";
    const purchaseDate = new Date("2024-01-26T10:41:34.533Z");

    // Check if purchase exists
    const { data: existingPurchase } = await supabase
      .from('purchases')
      .select('*')
      .eq('order_number', orderNumber)
      .maybeSingle();

    let purchaseId: string;

    if (existingPurchase) {
      console.log('⚠️  Purchase already exists, deleting and recreating...');
      // Delete existing
      await supabase.from('purchase_items').delete().eq('purchase_id', existingPurchase.id);
      await supabase.from('user_ebooks').delete().eq('user_id', userId).in('ebook_id', [atomicHabitsId, filosofiTerasId, psychologyMoneyId]);
      await supabase.from('purchases').delete().eq('id', existingPurchase.id);
    }

    const { data: purchase, error: purchaseError } = await supabase
      .from('purchases')
      .insert({
        user_id: userId,
        order_number: orderNumber,
        total: total,
        payment_status: 'completed',
        payment_method: 'bank_transfer',
        created_at: purchaseDate.toISOString(),
      })
      .select()
      .single();

    if (purchaseError) {
      console.error('❌ Error creating purchase:', purchaseError);
      return;
    }

    purchaseId = purchase.id;
    console.log('✓ Purchase created:', purchase.order_number);

    // Step 4: Create purchase items
    console.log('\n🛒 Creating purchase items...');
    const purchaseItems = [
      {
        purchase_id: purchaseId,
        ebook_id: atomicHabitsId,
        price: ebookMap["Atomic Habits"].price,
        quantity: 1,
        purchase_type: 'buy',
        subtotal: ebookMap["Atomic Habits"].price,
      },
      {
        purchase_id: purchaseId,
        ebook_id: filosofiTerasId,
        price: ebookMap["Filosofi Teras"].subscription_price,
        quantity: 1,
        purchase_type: 'subscription',
        subtotal: ebookMap["Filosofi Teras"].subscription_price,
      },
      {
        purchase_id: purchaseId,
        ebook_id: psychologyMoneyId,
        price: ebookMap["The Psychology of Money"].price,
        quantity: 1,
        purchase_type: 'buy',
        subtotal: ebookMap["The Psychology of Money"].price,
      },
    ];

    const { error: itemsError } = await supabase
      .from('purchase_items')
      .insert(purchaseItems);

    if (itemsError) {
      console.error('❌ Error creating purchase items:', itemsError);
      return;
    }
    console.log('✓ Purchase items created');

    // Step 5: Create user_ebooks
    console.log('\n📖 Granting ebook access...');
    const userEbooks = [
      {
        user_id: userId,
        ebook_id: atomicHabitsId,
        purchase_id: purchaseId,
        purchase_type: 'buy',
        granted_at: new Date().toISOString(),
      },
      {
        user_id: userId,
        ebook_id: filosofiTerasId,
        purchase_id: purchaseId,
        purchase_type: 'subscription',
        access_expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        granted_at: new Date().toISOString(),
      },
      {
        user_id: userId,
        ebook_id: psychologyMoneyId,
        purchase_id: purchaseId,
        purchase_type: 'buy',
        granted_at: new Date().toISOString(),
      },
    ];

    const { error: userEbooksError } = await supabase
      .from('user_ebooks')
      .insert(userEbooks);

    if (userEbooksError) {
      console.error('❌ Error creating user ebooks:', userEbooksError);
      return;
    }
    console.log('✓ User ebooks created');

    console.log('\n✅ Mock data seeded successfully!');
    console.log(`\n📊 Summary:`);
    console.log(`   - E-books: 3`);
    console.log(`   - Purchase: ${orderNumber}`);
    console.log(`   - Total: Rp ${total.toLocaleString('id-ID')}`);
    console.log(`   - Status: PAID\n`);

  } catch (error: any) {
    console.error('❌ Error seeding mock data:', error);
    throw error;
  }
}

// Main execution
async function main() {
  let userId = process.argv[2];

  // If no user ID provided, try to get first user
  if (!userId) {
    console.log('🔍 No user ID provided, fetching first user...\n');
    try {
      const { data: users, error } = await supabase.auth.admin.listUsers();
      
      if (error || !users || users.users.length === 0) {
        console.error('❌ No users found. Please:');
        console.log('   1. Register a user at /auth/register');
        console.log('   2. Or provide user ID: npm run seed <user-id>');
        console.log('\n   To get user ID, run: npm run get-users');
        process.exit(1);
      }
      
      userId = users.users[0].id;
      console.log(`✓ Using user: ${users.users[0].email || userId}\n`);
    } catch (error: any) {
      console.error('❌ Error fetching users:', error.message);
      console.log('\n💡 Tip: You need SUPABASE_SERVICE_ROLE_KEY to list users.');
      console.log('   Or provide user ID directly: npm run seed <user-id>');
      process.exit(1);
    }
  }

  await seedMockData(userId);
}

// Run if executed directly
if (require.main === module) {
  main().catch(console.error);
}

export { seedMockData, seedEbooks };
