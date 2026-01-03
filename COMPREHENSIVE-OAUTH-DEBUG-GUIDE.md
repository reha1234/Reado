# Comprehensive OAuth Debug Guide for Developers

## 🚀 Overview

Halaman debug yang komprehensif adalah alat penting untuk troubleshooting OAuth issues. Guide ini menunjukkan cara membuat debug tool yang mencek semua aspek OAuth configuration.

## 📋 What Makes a Great Debug Page

### 1. **Comprehensive Coverage**
- Environment variables validation
- Service connectivity testing
- Configuration verification
- Network diagnostics
- Error analysis and recommendations

### 2. **User Experience**
- Clear visual indicators (✅/❌/⚠️)
- Expandable sections for detailed info
- Quick action buttons
- Real-time status updates

### 3. **Developer-Friendly**
- Detailed error messages
- Specific recommendations
- Console logging
- Export capabilities

## 🛠️ Implementation Guide

### Step 1: Create Debug Class Structure

```typescript
// Define comprehensive interfaces
export interface OAuthDebugResult {
  success: boolean;
  timestamp: string;
  environment: EnvironmentCheck;
  supabase: SupabaseCheck;
  google: GoogleCheck;
  network: NetworkCheck;
  configuration: ConfigurationCheck;
  recommendations: string[];
  errors: string[];
  warnings: string[];
}

// Create main debugger class
export class OAuthDebugger {
  private results: Partial<OAuthDebugResult> = {};

  async runFullDiagnostic(): Promise<OAuthDebugResult> {
    // Run all checks in parallel
    const [environment, supabase, google, network, configuration] = 
      await Promise.all([
        this.checkEnvironment(),
        this.checkSupabase(),
        this.checkGoogle(),
        this.checkNetwork(),
        this.checkConfiguration()
      ]);
    
    // Generate recommendations and collect errors
    const recommendations = this.generateRecommendations({...});
    const errors = this.collectErrors({...});
    
    return {
      success: this.calculateSuccess({...}),
      timestamp: new Date().toISOString(),
      environment,
      supabase,
      google,
      network,
      configuration,
      recommendations,
      errors,
      warnings
    };
  }
}
```

### Step 2: Implement Specific Check Methods

```typescript
private async checkEnvironment(): Promise<EnvironmentCheck> {
  // Validate environment variables
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  return {
    hasSupabaseUrl: !!supabaseUrl,
    hasSupabaseAnonKey: !!supabaseAnonKey,
    hasGoogleClientId: !!googleClientId,
    supabaseUrlValid: supabaseUrl && this.isValidSupabaseUrl(supabaseUrl),
    supabaseAnonKeyValid: supabaseAnonKey && this.isValidSupabaseKey(supabaseAnonKey),
    googleClientIdValid: googleClientId && this.isValidGoogleClientId(googleClientId),
    missingVars: this.getMissingVars()
  };
}

private async checkGoogle(): Promise<GoogleCheck> {
  // Test Google OAuth endpoints
  try {
    const discoveryResponse = await fetch('https://accounts.google.com/.well-known/openid_configuration');
    if (discoveryResponse.ok) {
      const discovery = await discoveryResponse.json();
      
      // Test individual endpoints
      const [auth, token, userinfo] = await Promise.all([
        this.testEndpoint(discovery.authorization_endpoint),
        this.testEndpoint(discovery.token_endpoint),
        this.testEndpoint(discovery.userinfo_endpoint)
      ]);

      return {
        discovery: true,
        authorization: auth,
        token: token,
        userinfo: userinfo,
        endpoints: {
          authorization: discovery.authorization_endpoint,
          token: discovery.token_endpoint,
          userinfo: discovery.userinfo_endpoint,
          revocation: discovery.revocation_endpoint
        },
        clientId: this.validateClientId(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID)
      };
    }
  } catch (error) {
    return this.handleGoogleError(error);
  }
}
```

### Step 3: Create Smart Recommendations

```typescript
private generateRecommendations(checks: any): string[] {
  const recommendations: string[] = [];

  // Environment-based recommendations
  if (!checks.environment.hasSupabaseUrl) {
    recommendations.push('Set NEXT_PUBLIC_SUPABASE_URL in .env.local');
  }
  
  if (!checks.environment.hasGoogleClientId) {
    recommendations.push('Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env.local');
  }

  // Service-based recommendations
  if (!checks.supabase.connection) {
    recommendations.push('Check Supabase URL and API key configuration');
  }
  
  if (!checks.google.discovery) {
    recommendations.push('Check network connectivity to Google services');
  }

  // Configuration-based recommendations
  if (!checks.configuration.middleware.usingCorrectClient) {
    recommendations.push('Update middleware to use createServerClient');
  }

  return recommendations;
}
```

### Step 4: Build React Debug Interface

```typescript
export default function ComprehensiveOAuthDebugPage() {
  const [results, setResults] = useState<OAuthDebugResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  useEffect(() => {
    const runDiagnostic = async () => {
      const diagnosticResults = await oauthDebugger.runFullDiagnostic();
      setResults(diagnosticResults);
      
      // Auto-expand sections with errors
      const errorSections = identifyErrorSections(diagnosticResults);
      setExpandedSections(prev => new Set([...prev, ...errorSections]));
    };

    runDiagnostic();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header with overall status */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Comprehensive OAuth Debug</h1>
        <div className="flex items-center gap-4">
          <span className={`text-lg font-semibold ${getStatusColor(results.success)}`}>
            {getStatusIcon(results.success)} Overall Status: {results.success ? 'PASS' : 'FAIL'}
          </span>
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button onClick={() => window.location.href = '/auth/login'}>
            Test OAuth Login
          </button>
          <button onClick={() => window.open('https://supabase.com/dashboard', '_blank')}>
            Supabase Dashboard
          </button>
          <button onClick={() => window.open('https://console.cloud.google.com/', '_blank')}>
            Google Console
          </button>
          <button onClick={() => window.location.reload()}>
            Re-run Diagnostic
          </button>
        </div>
      </div>

      {/* Errors and warnings */}
      {results.errors.length > 0 && (
        <ErrorSection errors={results.errors} />
      )}

      {/* Detailed sections */}
      <DetailedSection 
        title="📋 Environment Variables" 
        data={results.environment}
        expanded={expandedSections.has('environment')}
        onToggle={() => toggleSection('environment')}
      />
    </div>
  );
}
```

## 🔍 Key Features to Implement

### 1. **Parallel Testing**
```typescript
// Run all checks simultaneously for speed
const [environment, supabase, google, network, configuration] = 
  await Promise.all([
    this.checkEnvironment(),
    this.checkSupabase(),
    this.checkGoogle(),
    this.checkNetwork(),
    this.checkConfiguration()
  ]);
```

### 2. **Smart Error Detection**
```typescript
private identifyErrorSections(results: OAuthDebugResult): string[] {
  const sections = [];
  
  if (results.errors.length > 0) sections.push('errors');
  if (!results.environment.hasSupabaseUrl) sections.push('environment');
  if (!results.supabase.connection) sections.push('supabase');
  if (!results.google.discovery) sections.push('google');
  
  return sections;
}
```

### 3. **Comprehensive Validation**
```typescript
private isValidSupabaseUrl(url: string): boolean {
  return url.includes('supabase.co') && url.startsWith('https://');
}

private isValidGoogleClientId(clientId: string): boolean {
  return clientId.includes('.googleusercontent.com') && clientId.length > 20;
}

private isValidSupabaseKey(key: string): boolean {
  return key.length > 100 && key.startsWith('eyJ');
}
```

### 4. **Network Diagnostics**
```typescript
private async checkNetwork(): Promise<NetworkCheck> {
  const tests = await Promise.allSettled([
    this.testInternetConnection(),
    this.testDNSResolution(),
    this.testGoogleServices(),
    this.testSupabaseServices()
  ]);

  return {
    internetConnection: tests[0].status === 'fulfilled',
    dnsResolution: tests[1].status === 'fulfilled',
    googleServices: tests[2].status === 'fulfilled',
    supabaseServices: tests[3].status === 'fulfilled',
    cors: true, // Assume working if we can make requests
    proxy: false // Detect if needed
  };
}
```

## 📊 What to Check

### Environment Variables
- [ ] NEXT_PUBLIC_SUPABASE_URL exists and valid
- [ ] NEXT_PUBLIC_SUPABASE_ANON_KEY exists and valid
- [ ] NEXT_PUBLIC_GOOGLE_CLIENT_ID exists and valid
- [ ] No missing variables

### Supabase Configuration
- [ ] Connection to Supabase API
- [ ] Project exists and accessible
- [ ] Authentication enabled
- [ ] Google provider enabled
- [ ] Redirect URLs configured correctly

### Google OAuth
- [ ] Discovery endpoint accessible
- [ ] Authorization endpoint accessible
- [ ] Token endpoint accessible
- [ ] Client ID format valid
- [ ] Network connectivity to Google

### Application Configuration
- [ ] Middleware using correct client
- [ ] Cookie handling consistent
- [ ] Callback route configured
- [ ] Error handling implemented

### Network Connectivity
- [ ] Internet connection available
- [ ] DNS resolution working
- [ ] No proxy/firewall blocking
- [ ] CORS policies correct

## 🎯 Best Practices

### 1. **Error Prioritization**
- Critical errors first (missing env vars, no connection)
- Warnings next (configuration issues)
- Recommendations last (optimizations)

### 2. **User Experience**
- Loading states with progress indicators
- Expandable sections for detailed info
- Clear visual indicators (colors, icons)
- Quick action buttons for common tasks

### 3. **Developer Experience**
- Detailed console logging
- Export capabilities
- Copy-paste friendly error messages
- Links to relevant documentation

### 4. **Performance**
- Parallel testing for speed
- Caching for repeated checks
- Minimal network requests
- Efficient DOM updates

## 🚀 Advanced Features

### 1. **Export/Import Results**
```typescript
const exportResults = () => {
  const dataStr = JSON.stringify(results, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
  
  const exportFileDefaultName = `oauth-debug-${Date.now()}.json`;
  
  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', exportFileDefaultName);
  linkElement.click();
};
```

### 2. **Real-time Monitoring**
```typescript
const [isMonitoring, setIsMonitoring] = useState(false);

const startMonitoring = () => {
  setIsMonitoring(true);
  const interval = setInterval(async () => {
    const results = await oauthDebugger.runFullDiagnostic();
    setResults(results);
  }, 30000); // Check every 30 seconds
  
  return () => clearInterval(interval);
};
```

### 3. **Integration Tests**
```typescript
const runIntegrationTests = async () => {
  // Test actual OAuth flow
  const testResults = await Promise.all([
    testOAuthInitiation(),
    testCallbackHandling(),
    testSessionCreation(),
    testRedirectFlow()
  ]);
  
  return testResults;
};
```

## 📚 Resources

- [OAuth 2.0 Specification](https://oauth.net/2/)
- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Supabase Auth Guide](https://supabase.com/docs/guides/auth)
- [Next.js Authentication](https://nextjs.org/docs/authentication)

---

## 🎉 Conclusion

Debug page yang komprehensif adalah investasi yang sangat berharga untuk:
- **Faster debugging** - Identifikasi masalah dengan cepat
- **Better UX** - User tidak perlu guess masalahnya
- **Developer productivity** - Clear action items
- **Reduced support tickets** - Self-service troubleshooting

Implement guide ini dan Anda akan memiliki debug tool yang powerful untuk OAuth issues!
