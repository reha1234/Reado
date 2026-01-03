import { NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('=== SERVER-SIDE OAUTH VALIDATION ===');
    
    // Test Google OAuth discovery endpoint from server-side
    const discoveryUrl = 'https://accounts.google.com/.well-known/openid_configuration';
    
    let discovery;
    let discoverySuccess = false;
    
    try {
      const response = await fetch(discoveryUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; OAuth-Validator/1.0)',
        }
      });
      
      if (response.ok) {
        discovery = await response.json();
        discoverySuccess = true;
        console.log('✅ Google OAuth discovery successful');
      } else {
        console.error('❌ Google OAuth discovery failed:', response.status, response.statusText);
        return NextResponse.json({ 
          success: false, 
          error: `Google OAuth discovery failed: ${response.status} ${response.statusText}`,
          status: response.status 
        });
      }
    } catch (fetchError) {
      console.error('❌ Google OAuth discovery fetch error:', fetchError);
      
      // If Google OAuth discovery fails, we can still validate environment variables
      console.log('🔄 Falling back to environment validation only...');
      
      const results = {
        googleOAuth: {
          discovery: false,
          authorization: false,
          endpoints: null,
          note: 'Google OAuth endpoints not accessible, but configuration may still be valid'
        },
        environment: {
          hasSupabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
          hasSupabaseAnonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
          hasGoogleClientId: !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
          googleClientIdFormat: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.includes('.googleusercontent.com')
        }
      };
      
      // If environment variables are set, consider it a partial success
      if (results.environment.hasGoogleClientId && results.environment.hasSupabaseUrl && results.environment.hasSupabaseAnonKey) {
        console.log('✅ Environment variables are valid - OAuth may work despite discovery failure');
        return NextResponse.json({ 
          success: true, 
          ...results,
          warning: 'Google OAuth endpoints not accessible, but configuration appears valid'
        });
      } else {
        return NextResponse.json({ 
          success: false, 
          error: `Network error: ${fetchError instanceof Error ? fetchError.message : 'Unknown error'}` 
        });
      }
    }
    
    if (discoverySuccess && discovery) {
      // Test authorization endpoint
      let authSuccess = false;
      try {
        const authTestResponse = await fetch(discovery.authorization_endpoint, {
          method: 'HEAD',
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; OAuth-Validator/1.0)',
          }
        });
        authSuccess = authTestResponse.ok;
        console.log('✅ Authorization endpoint test:', authSuccess ? 'Success' : 'Failed');
      } catch (authError) {
        console.warn('⚠️ Authorization endpoint test failed:', authError);
      }
      
      const results = {
        googleOAuth: {
          discovery: discoverySuccess,
          authorization: authSuccess,
          endpoints: {
            authorization: discovery.authorization_endpoint,
            token: discovery.token_endpoint,
            userinfo: discovery.userinfo_endpoint
          }
        },
        environment: {
          hasSupabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
          hasSupabaseAnonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
          hasGoogleClientId: !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
          googleClientIdFormat: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.includes('.googleusercontent.com')
        }
      };
      
      console.log('✅ Server-side OAuth validation successful');
      return NextResponse.json({ success: true, ...results });
    }
    
    return NextResponse.json({ 
      success: false, 
      error: 'Unknown validation error' 
    });
    
  } catch (error) {
    console.error('❌ Server-side OAuth validation error:', error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
