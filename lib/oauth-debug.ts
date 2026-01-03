// Google OAuth Setup Checklist & Debug Helper

export const GOOGLE_OAUTH_CHECKLIST = {
  ENVIRONMENT_VARIABLES: [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  ],
  SUPABASE_SETTINGS: [
    'Authentication > Providers > Google enabled',
    'Google Client ID configured',
    'Google Client Secret configured',
    'Authorized redirect URLs configured',
  ],
  REDIRECT_URLS: [
    'http://localhost:3000/auth/callback',
    'https://yourdomain.com/auth/callback',
  ],
  COMMON_ISSUES: [
    'Missing environment variables',
    'Incorrect redirect URL in Supabase',
    'Google OAuth app not properly configured',
    'CORS issues',
    'Network connectivity',
  ]
};

export function debugGoogleOAuth() {
  console.group('🔍 Google OAuth Debug Information');
  
  // Check environment variables
  console.log('📋 Environment Variables:');
  console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Set' : '❌ Missing');
  console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing');
  
  // Check current URL
  console.log('🌐 Current URL:', window.location.origin);
  console.log('🔄 Expected Callback URL:', `${window.location.origin}/auth/callback`);
  
  // Check if we're in development
  console.log('🛠️ Environment:', process.env.NODE_ENV);
  
  console.groupEnd();
}

export function validateGoogleOAuthSetup() {
  const issues = [];
  
  // Check environment variables
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    issues.push('NEXT_PUBLIC_SUPABASE_URL is not set');
  }
  
  if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    issues.push('NEXT_PUBLIC_SUPABASE_ANON_KEY is not set');
  }
  
  // Check if we're in browser
  if (typeof window !== 'undefined') {
    const currentOrigin = window.location.origin;
    const expectedCallback = `${currentOrigin}/auth/callback`;
    
    console.log('🔍 OAuth Validation Results:');
    console.log('Current Origin:', currentOrigin);
    console.log('Expected Callback URL:', expectedCallback);
    
    // Check if URL is valid
    if (currentOrigin.includes('localhost') || currentOrigin.includes('127.0.0.1')) {
      console.log('✅ Development environment detected');
    } else if (currentOrigin.startsWith('https://')) {
      console.log('✅ Production environment detected');
    } else {
      issues.push('Invalid environment - not localhost or HTTPS');
    }
  }
  
  return issues;
}

// Add this to your login page for debugging
export const getGoogleOAuthDebugInfo = () => {
  if (process.env.NODE_ENV === 'development') {
    debugGoogleOAuth();
    const issues = validateGoogleOAuthSetup();
    if (issues.length > 0) {
      console.error('❌ Issues found:', issues);
      return { success: false, issues };
    } else {
      console.log('✅ Setup looks good!');
      return { success: true, issues: [] };
    }
  }
  return { success: false, issues: ['Not in development mode'] };
};
