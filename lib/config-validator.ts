// Configuration Validation Tool
export interface OAuthConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  googleClientId: string;
  redirectUris: string[];
}

export const validateSupabaseConfig = (): OAuthConfig | null => {
  const config = {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    redirectUris: [
      'http://localhost:3000/auth/callback',
      'https://your-domain.com/auth/callback',
      // Tambahkan production URL Anda
    ]
  };

  console.log('=== CONFIGURATION CHECK ===');
  console.log('Supabase URL:', config.supabaseUrl ? '✓ Set' : '✗ Missing');
  console.log('Supabase Anon Key:', config.supabaseAnonKey ? '✓ Set' : '✗ Missing');
  console.log('Google Client ID:', config.googleClientId ? '✓ Set' : '✗ Missing');

  if (!config.supabaseUrl || !config.supabaseAnonKey) {
    console.error('❌ Supabase configuration incomplete');
    return null;
  }

  return config;
};

export const testSupabaseConnection = async (config: OAuthConfig) => {
  try {
    console.log('=== TESTING SUPABASE CONNECTION ===');
    
    const response = await fetch(`${config.supabaseUrl}/rest/v1/`, {
      headers: {
        'apikey': config.supabaseAnonKey,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      console.log('✅ Supabase connection successful');
      return true;
    } else {
      console.error('❌ Supabase connection failed:', response.status, response.statusText);
      return false;
    }
  } catch (error) {
    console.error('❌ Supabase connection error:', error);
    return false;
  }
};

export const validateGoogleOAuthConfig = async (config: OAuthConfig) => {
  try {
    console.log('=== TESTING GOOGLE OAUTH CONFIG ===');
    
    // Use server-side API to avoid CORS issues
    const response = await fetch('/api/validate-oauth');
    
    if (response.ok) {
      const data = await response.json();
      
      if (data.success) {
        console.log('✅ Google OAuth discovery endpoint accessible');
        console.log('✅ Google OAuth authorization endpoint reachable');
        console.log('Authorization endpoint:', data.googleOAuth.endpoints.authorization);
        console.log('Token endpoint:', data.googleOAuth.endpoints.token);
        
        // Check environment variables
        if (data.environment.hasGoogleClientId && data.environment.hasSupabaseUrl && data.environment.hasSupabaseAnonKey) {
          console.log('✅ All required environment variables are set');
          
          if (data.environment.googleClientIdFormat) {
            console.log('✅ Google Client ID format is valid');
          } else {
            console.warn('⚠️ Google Client ID format may be invalid');
          }
          
          return true;
        } else {
          console.error('❌ Missing required environment variables');
          return false;
        }
      } else {
        console.error('❌ Server-side OAuth validation failed:', data.error);
        return false;
      }
    } else {
      console.error('❌ Failed to call validation API');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Google OAuth configuration error:', error);
    
    // Fallback to basic validation if API fails
    console.log('🔄 Falling back to basic validation...');
    
    const hasGoogleClientId = !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const hasSupabaseUrl = !!process.env.NEXT_PUBLIC_SUPABASE_URL;
    const hasSupabaseAnonKey = !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    
    if (hasGoogleClientId && hasSupabaseUrl && hasSupabaseAnonKey) {
      console.log('✅ Basic validation passed - environment variables are set');
      console.log('📝 Note: Full OAuth validation requires server-side access');
      return true;
    } else {
      console.error('❌ Missing required environment variables');
      return false;
    }
  }
};

export const generateConfigChecklist = () => {
  console.log('=== CONFIGURATION CHECKLIST ===');
  console.log('');
  console.log('🔧 SUPABASE DASHBOARD:');
  console.log('1. Go to Project > Authentication > Providers');
  console.log('2. Enable Google provider');
  console.log('3. Add Google Client ID and Client Secret');
  console.log('4. Add redirect URLs:');
  console.log('   - http://localhost:3000/auth/callback (development)');
  console.log('   - https://your-domain.com/auth/callback (production)');
  console.log('5. Enable "Confirm email" jika diperlukan');
  console.log('');
  console.log('🔧 GOOGLE CLOUD CONSOLE:');
  console.log('1. Go to Google Cloud Console > APIs & Services > Credentials');
  console.log('2. Create OAuth 2.0 Client ID');
  console.log('3. Application type: "Web application"');
  console.log('4. Authorized redirect URIs:');
  console.log('   - http://localhost:3000/auth/callback');
  console.log('   - https://your-domain.com/auth/callback');
  console.log('5. Copy Client ID and Client Secret');
  console.log('6. Add to Supabase dashboard');
  console.log('');
  console.log('🔧 ENVIRONMENT VARIABLES (.env):');
  console.log('NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co');
  console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key');
  console.log('NEXT_PUBLIC_GOOGLE_CLIENT_ID=REMOVED
  console.log('');
  console.log('🔧 NEXT.JS CONFIGURATION:');
  console.log('1. Pastikan middleware.ts benar');
  console.log('2. Callback route terdaftar');
  console.log('3. CORS configuration benar');
};

export const debugOAuthFlow = () => {
  console.log('=== OAUTH FLOW DEBUG ===');
  console.log('1. User clicks "Login with Google"');
  console.log('2. Generate PKCE code verifier and challenge');
  console.log('3. Store code verifier in session');
  console.log('4. Redirect to Google OAuth');
  console.log('5. User authorizes in Google');
  console.log('6. Google redirects to callback URL');
  console.log('7. Exchange code for session');
  console.log('8. Verify PKCE challenge');
  console.log('9. Create user session');
  console.log('10. Redirect to dashboard');
  console.log('');
  console.log('🔍 CHECKPOINTS:');
  console.log('- Check browser console for errors');
  console.log('- Check Network tab for failed requests');
  console.log('- Check Supabase logs');
  console.log('- Check Google OAuth consent screen');
};
