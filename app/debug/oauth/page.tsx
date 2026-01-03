"use client";

import { useState, useEffect } from "react";
import { validateSupabaseConfig, testSupabaseConnection, validateGoogleOAuthConfig, generateConfigChecklist, debugOAuthFlow } from "@/lib/config-validator";

export default function OAuthDebugPage() {
  const [config, setConfig] = useState<any>(null);
  const [supabaseConnection, setSupabaseConnection] = useState<boolean | null>(null);
  const [googleOAuth, setGoogleOAuth] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const runValidation = async () => {
      try {
        setLoading(true);
        
        // Validate configuration
        const validatedConfig = validateSupabaseConfig();
        setConfig(validatedConfig);
        
        if (validatedConfig) {
          // Test connections
          const supabaseResult = await testSupabaseConnection(validatedConfig);
          setSupabaseConnection(supabaseResult);
          
          const googleResult = await validateGoogleOAuthConfig(validatedConfig);
          setGoogleOAuth(googleResult);
        }
        
        // Generate checklist
        generateConfigChecklist();
        debugOAuthFlow();
        
      } catch (error) {
        console.error("Validation error:", error);
      } finally {
        setLoading(false);
      }
    };

    runValidation();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Validating OAuth configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">OAuth Configuration Debug</h1>
        
        {/* Configuration Status */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Configuration Status</h2>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span>Supabase URL:</span>
              <span className={`px-3 py-1 rounded ${config?.supabaseUrl ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {config?.supabaseUrl ? '✓ Set' : '✗ Missing'}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span>Supabase Anon Key:</span>
              <span className={`px-3 py-1 rounded ${config?.supabaseAnonKey ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {config?.supabaseAnonKey ? '✓ Set' : '✗ Missing'}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span>Google Client ID:</span>
              <span className={`px-3 py-1 rounded ${config?.googleClientId ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {config?.googleClientId ? '✓ Set' : '✗ Missing'}
              </span>
            </div>
          </div>
        </div>

        {/* Connection Tests */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Connection Tests</h2>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span>Supabase Connection:</span>
              <span className={`px-3 py-1 rounded ${supabaseConnection === true ? 'bg-green-100 text-green-800' : supabaseConnection === false ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                {supabaseConnection === true ? '✓ Connected' : supabaseConnection === false ? '✗ Failed' : '⏳ Testing...'}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span>Google OAuth:</span>
              <span className={`px-3 py-1 rounded ${googleOAuth === true ? 'bg-green-100 text-green-800' : googleOAuth === false ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                {googleOAuth === true ? '✓ Available' : googleOAuth === false ? '✗ Failed' : '⏳ Testing...'}
              </span>
            </div>
          </div>
        </div>

        {/* Environment Variables */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Environment Variables</h2>
          
          <div className="bg-gray-100 rounded p-4 font-mono text-sm">
            <div>NEXT_PUBLIC_SUPABASE_URL: {process.env.NEXT_PUBLIC_SUPABASE_URL ? '✓ Set' : '✗ Missing'}</div>
            <div>NEXT_PUBLIC_SUPABASE_ANON_KEY: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✓ Set' : '✗ Missing'}</div>
            <div>NEXT_PUBLIC_GOOGLE_CLIENT_ID: {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? '✓ Set' : '✗ Missing'}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Actions</h2>
          
          <div className="space-y-3">
            <button 
              onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
              className="w-full bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              Open Supabase Dashboard
            </button>
            
            <button 
              onClick={() => window.open('https://console.cloud.google.com/', '_blank')}
              className="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Open Google Cloud Console
            </button>
            
            <button 
              onClick={() => window.location.href = '/auth/login'}
              className="w-full bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
            >
              Test OAuth Login
            </button>
          </div>
        </div>

        {/* Debug Info */}
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-800 mb-2">🔍 Debug Information</h3>
          <p className="text-yellow-700 text-sm">
            Check the browser console for detailed validation results and error messages.
            Open Developer Tools (F12) and look at the Console tab.
          </p>
        </div>
      </div>
    </div>
  );
}
