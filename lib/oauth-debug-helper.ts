// Utility untuk debugging dan handling PKCE issues
export const handleOAuthError = (error: any) => {
  console.error('OAuth Error Details:', {
    message: error.message,
    code: error.code,
    status: error.status,
    name: error.name
  });

  // Specific PKCE error handling
  if (error.message?.includes('code verifier') || error.message?.includes('code challenge')) {
    console.warn('PKCE Error Detected - This usually happens when:');
    console.warn('1. Browser blocks third-party cookies');
    console.warn('2. Session storage is cleared');
    console.warn('3. Multiple OAuth flows in quick succession');
    
    return {
      userMessage: 'Kode verifikasi tidak valid. Silakan coba login lagi.',
      debugInfo: 'PKCE verification failed - Try clearing browser cache and cookies'
    };
  }

  // Network errors
  if (error.message?.includes('network') || error.message?.includes('fetch')) {
    return {
      userMessage: 'Masalah koneksi jaringan. Periksa internet Anda dan coba lagi.',
      debugInfo: 'Network connectivity issue'
    };
  }

  // Timeout errors
  if (error.message?.includes('timeout')) {
    return {
      userMessage: 'Request timeout. Silakan coba lagi.',
      debugInfo: 'Request timeout occurred'
    };
  }

  // Default error
  return {
    userMessage: error.message || 'Authentication failed',
    debugInfo: 'Unknown OAuth error'
  };
};

export const clearAuthStorage = () => {
  try {
    // Clear all auth-related storage
    localStorage.removeItem('supabase.auth.token');
    localStorage.removeItem('supabase.auth.refreshToken');
    sessionStorage.removeItem('supabase.auth.token');
    sessionStorage.removeItem('supabase.auth.refreshToken');
    
    // Clear any PKCE-related storage
    localStorage.removeItem('supabase.auth.codeVerifier');
    localStorage.removeItem('supabase.auth.codeChallenge');
    
    console.log('Auth storage cleared');
  } catch (error) {
    console.error('Error clearing auth storage:', error);
  }
};

export const validateOAuthConfig = () => {
  const requiredEnvVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY'
  ];
  
  const missing = requiredEnvVars.filter(env => !process.env[env]);
  
  if (missing.length > 0) {
    console.error('Missing environment variables:', missing);
    return false;
  }
  
  return true;
};
