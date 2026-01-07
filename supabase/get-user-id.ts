import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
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

async function getUsers() {
  console.log('📋 Fetching users from Supabase...\n');
  
  try {
    const { data: users, error } = await supabase.auth.admin.listUsers();
    
    if (error) {
      console.error('❌ Error fetching users:', error);
      console.log('\n💡 Tip: You need SUPABASE_SERVICE_ROLE_KEY to list users.');
      console.log('   Get it from: Supabase Dashboard > Settings > API > service_role key');
      return;
    }
    
    if (!users || users.users.length === 0) {
      console.log('⚠️  No users found in database');
      console.log('   Please create a user first by registering at /auth/register');
      return;
    }
    
    console.log('👥 Available users:\n');
    users.users.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.email || user.id}`);
      console.log(`      ID: ${user.id}`);
      console.log(`      Created: ${new Date(user.created_at).toLocaleString('id-ID')}\n`);
    });
    
    console.log('💡 To seed data, run:');
    console.log(`   npm run seed ${users.users[0].id}`);
    console.log('\n   Or use any user ID from the list above.');
    
    return users.users;
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    console.log('\n💡 Make sure you have SUPABASE_SERVICE_ROLE_KEY in .env.local');
  }
}

async function main() {
  await getUsers();
}

main().catch(console.error);
