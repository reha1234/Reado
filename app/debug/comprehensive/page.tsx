"use client";

import { useState, useEffect } from "react";
import { oauthDebugger, type OAuthDebugResult } from "@/lib/oauth-debugger";

export default function ComprehensiveOAuthDebugPage() {
  const [results, setResults] = useState<OAuthDebugResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['environment']));

  useEffect(() => {
    const runDiagnostic = async () => {
      try {
        setLoading(true);
        const diagnosticResults = await oauthDebugger.runFullDiagnostic();
        setResults(diagnosticResults);
        
        // Auto-expand sections with errors
        const sectionsWithErrors = new Set<string>();
        if (diagnosticResults.errors.length > 0) {
          sectionsWithErrors.add('errors');
        }
        if (diagnosticResults.warnings.length > 0) {
          sectionsWithErrors.add('warnings');
        }
        if (!diagnosticResults.environment.hasSupabaseUrl || !diagnosticResults.environment.hasSupabaseAnonKey) {
          sectionsWithErrors.add('environment');
        }
        if (!diagnosticResults.supabase.connection) {
          sectionsWithErrors.add('supabase');
        }
        if (!diagnosticResults.google.discovery) {
          sectionsWithErrors.add('google');
        }
        
        setExpandedSections(prev => new Set([...prev, ...sectionsWithErrors]));
      } catch (error) {
        console.error("Diagnostic failed:", error);
      } finally {
        setLoading(false);
      }
    };

    runDiagnostic();
  }, []);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(section)) {
        newSet.delete(section);
      } else {
        newSet.add(section);
      }
      return newSet;
    });
  };

  const getStatusColor = (success: boolean) => {
    return success ? 'text-green-600' : 'text-red-600';
  };

  const getStatusIcon = (success: boolean) => {
    return success ? '✅' : '❌';
  };

  const getWarningIcon = () => {
    return '⚠️';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-lg font-semibold">Running Comprehensive OAuth Diagnostic...</p>
          <p className="text-sm text-gray-600 mt-2">This may take a few seconds</p>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">Diagnostic failed to run</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Comprehensive OAuth Debug</h1>
          <p className="text-gray-600">
            Complete diagnostic of OAuth configuration and connectivity
          </p>
          <div className="mt-4">
            <span className={`text-lg font-semibold ${getStatusColor(results.success)}`}>
              {getStatusIcon(results.success)} Overall Status: {results.success ? 'PASS' : 'FAIL'}
            </span>
            <span className="ml-4 text-sm text-gray-500">
              Last checked: {new Date(results.timestamp).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button 
              onClick={() => window.location.href = '/auth/login'}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Test OAuth Login
            </button>
            <button 
              onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              Supabase Dashboard
            </button>
            <button 
              onClick={() => window.open('https://console.cloud.google.com/', '_blank')}
              className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
            >
              Google Console
            </button>
            <button 
              onClick={() => window.location.reload()}
              className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
            >
              Re-run Diagnostic
            </button>
          </div>
        </div>

        {/* Errors Section */}
        {results.errors.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
            <div 
              className="flex justify-between items-center cursor-pointer"
              onClick={() => toggleSection('errors')}
            >
              <h2 className="text-xl font-semibold text-red-800">
                {getWarningIcon()} Critical Errors ({results.errors.length})
              </h2>
              <span className="text-red-600">
                {expandedSections.has('errors') ? '▼' : '▶'}
              </span>
            </div>
            {expandedSections.has('errors') && (
              <div className="mt-4 space-y-2">
                {results.errors.map((error, index) => (
                  <div key={index} className="bg-white p-3 rounded border border-red-200">
                    <p className="text-red-700">{error}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Warnings Section */}
        {results.warnings.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
            <div 
              className="flex justify-between items-center cursor-pointer"
              onClick={() => toggleSection('warnings')}
            >
              <h2 className="text-xl font-semibold text-yellow-800">
                {getWarningIcon()} Warnings ({results.warnings.length})
              </h2>
              <span className="text-yellow-600">
                {expandedSections.has('warnings') ? '▼' : '▶'}
              </span>
            </div>
            {expandedSections.has('warnings') && (
              <div className="mt-4 space-y-2">
                {results.warnings.map((warning, index) => (
                  <div key={index} className="bg-white p-3 rounded border border-yellow-200">
                    <p className="text-yellow-700">{warning}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Recommendations */}
        {results.recommendations.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-blue-800 mb-4">
              💡 Recommendations
            </h2>
            <div className="space-y-2">
              {results.recommendations.map((rec, index) => (
                <div key={index} className="bg-white p-3 rounded border border-blue-200">
                  <p className="text-blue-700">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Detailed Sections */}
        <div className="space-y-6">
          {/* Environment Variables */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div 
              className="flex justify-between items-center cursor-pointer"
              onClick={() => toggleSection('environment')}
            >
              <h2 className="text-xl font-semibold">📋 Environment Variables</h2>
              <span className="text-gray-600">
                {expandedSections.has('environment') ? '▼' : '▶'}
              </span>
            </div>
            {expandedSections.has('environment') && (
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Supabase URL:</span>
                    <span className={getStatusColor(results.environment.hasSupabaseUrl)}>
                      {getStatusIcon(results.environment.hasSupabaseUrl)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Supabase Anon Key:</span>
                    <span className={getStatusColor(results.environment.hasSupabaseAnonKey)}>
                      {getStatusIcon(results.environment.hasSupabaseAnonKey)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Google Client ID:</span>
                    <span className={getStatusColor(results.environment.hasGoogleClientId)}>
                      {getStatusIcon(results.environment.hasGoogleClientId)}
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>URL Valid:</span>
                    <span className={getStatusColor(results.environment.supabaseUrlValid)}>
                      {getStatusIcon(results.environment.supabaseUrlValid)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Key Valid:</span>
                    <span className={getStatusColor(results.environment.supabaseAnonKeyValid)}>
                      {getStatusIcon(results.environment.supabaseAnonKeyValid)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Client ID Valid:</span>
                    <span className={getStatusColor(results.environment.googleClientIdValid)}>
                      {getStatusIcon(results.environment.googleClientIdValid)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Supabase Configuration */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div 
              className="flex justify-between items-center cursor-pointer"
              onClick={() => toggleSection('supabase')}
            >
              <h2 className="text-xl font-semibold">🔧 Supabase Configuration</h2>
              <span className="text-gray-600">
                {expandedSections.has('supabase') ? '▼' : '▶'}
              </span>
            </div>
            {expandedSections.has('supabase') && (
              <div className="mt-4 space-y-3">
                <div className="flex justify-between">
                  <span>Connection:</span>
                  <span className={getStatusColor(results.supabase.connection)}>
                    {getStatusIcon(results.supabase.connection)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Project Exists:</span>
                  <span className={getStatusColor(results.supabase.projectExists)}>
                    {getStatusIcon(results.supabase.projectExists)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Auth Enabled:</span>
                  <span className={getStatusColor(results.supabase.authEnabled)}>
                    {getStatusIcon(results.supabase.authEnabled)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Google Provider:</span>
                  <span className={getStatusColor(results.supabase.googleProviderEnabled)}>
                    {getStatusIcon(results.supabase.googleProviderEnabled)}
                  </span>
                </div>
                <div className="mt-4">
                  <p className="font-semibold mb-2">Redirect URLs:</p>
                  {results.supabase.redirectUrls.map((url, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span>{url.url}</span>
                      <span className={getStatusColor(url.correct)}>
                        {getStatusIcon(url.correct)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Google OAuth */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div 
              className="flex justify-between items-center cursor-pointer"
              onClick={() => toggleSection('google')}
            >
              <h2 className="text-xl font-semibold">🔍 Google OAuth</h2>
              <span className="text-gray-600">
                {expandedSections.has('google') ? '▼' : '▶'}
              </span>
            </div>
            {expandedSections.has('google') && (
              <div className="mt-4 space-y-3">
                <div className="flex justify-between">
                  <span>Discovery Endpoint:</span>
                  <span className={getStatusColor(results.google.discovery)}>
                    {getStatusIcon(results.google.discovery)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Authorization Endpoint:</span>
                  <span className={getStatusColor(results.google.authorization)}>
                    {getStatusIcon(results.google.authorization)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Token Endpoint:</span>
                  <span className={getStatusColor(results.google.token)}>
                    {getStatusIcon(results.google.token)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Userinfo Endpoint:</span>
                  <span className={getStatusColor(results.google.userinfo)}>
                    {getStatusIcon(results.google.userinfo)}
                  </span>
                </div>
                <div className="mt-4">
                  <p className="font-semibold mb-2">Client ID Validation:</p>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Format:</span>
                      <span className={getStatusColor(results.google.clientId.format)}>
                        {getStatusIcon(results.google.clientId.format)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Length:</span>
                      <span className={getStatusColor(results.google.clientId.length)}>
                        {getStatusIcon(results.google.clientId.length)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Prefix:</span>
                      <span className={getStatusColor(results.google.clientId.prefix)}>
                        {getStatusIcon(results.google.clientId.prefix)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Network */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div 
              className="flex justify-between items-center cursor-pointer"
              onClick={() => toggleSection('network')}
            >
              <h2 className="text-xl font-semibold">🌐 Network Connectivity</h2>
              <span className="text-gray-600">
                {expandedSections.has('network') ? '▼' : '▶'}
              </span>
            </div>
            {expandedSections.has('network') && (
              <div className="mt-4 space-y-3">
                <div className="flex justify-between">
                  <span>Internet Connection:</span>
                  <span className={getStatusColor(results.network.internetConnection)}>
                    {getStatusIcon(results.network.internetConnection)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>DNS Resolution:</span>
                  <span className={getStatusColor(results.network.dnsResolution)}>
                    {getStatusIcon(results.network.dnsResolution)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Google Services:</span>
                  <span className={getStatusColor(results.network.googleServices)}>
                    {getStatusIcon(results.network.googleServices)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Supabase Services:</span>
                  <span className={getStatusColor(results.network.supabaseServices)}>
                    {getStatusIcon(results.network.supabaseServices)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>CORS:</span>
                  <span className={getStatusColor(results.network.cors)}>
                    {getStatusIcon(results.network.cors)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Application Configuration */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div 
              className="flex justify-between items-center cursor-pointer"
              onClick={() => toggleSection('configuration')}
            >
              <h2 className="text-xl font-semibold">⚙️ Application Configuration</h2>
              <span className="text-gray-600">
                {expandedSections.has('configuration') ? '▼' : '▶'}
              </span>
            </div>
            {expandedSections.has('configuration') && (
              <div className="mt-4 space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Middleware:</h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Correct Client:</span>
                      <span className={getStatusColor(results.configuration.middleware.usingCorrectClient)}>
                        {getStatusIcon(results.configuration.middleware.usingCorrectClient)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cookie Handling:</span>
                      <span className={getStatusColor(results.configuration.middleware.cookieHandling)}>
                        {getStatusIcon(results.configuration.middleware.cookieHandling)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Route Protection:</span>
                      <span className={getStatusColor(results.configuration.middleware.routeProtection)}>
                        {getStatusIcon(results.configuration.middleware.routeProtection)}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Callback Route:</h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Correct Client:</span>
                      <span className={getStatusColor(results.configuration.callback.usingCorrectClient)}>
                        {getStatusIcon(results.configuration.callback.usingCorrectClient)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cookie Handling:</span>
                      <span className={getStatusColor(results.configuration.callback.cookieHandling)}>
                        {getStatusIcon(results.configuration.callback.cookieHandling)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Error Handling:</span>
                      <span className={getStatusColor(results.configuration.callback.errorHandling)}>
                        {getStatusIcon(results.configuration.callback.errorHandling)}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Client-Side:</h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>OAuth Config:</span>
                      <span className={getStatusColor(results.configuration.clientSide.oauthConfig)}>
                        {getStatusIcon(results.configuration.clientSide.oauthConfig)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Redirect URL:</span>
                      <span className={getStatusColor(results.configuration.clientSide.redirectUrl)}>
                        {getStatusIcon(results.configuration.clientSide.redirectUrl)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Error Handling:</span>
                      <span className={getStatusColor(results.configuration.clientSide.errorHandling)}>
                        {getStatusIcon(results.configuration.clientSide.errorHandling)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
