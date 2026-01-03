// Test script to verify dark mode implementation
console.log('Testing dark mode implementation...');

// Check if ThemeContext exists
const fs = require('fs');
const path = require('path');

const themeContextPath = path.join(__dirname, 'contexts', 'ThemeContext.tsx');
if (fs.existsSync(themeContextPath)) {
  console.log('✅ ThemeContext.tsx exists');
} else {
  console.log('❌ ThemeContext.tsx not found');
}

// Check if providers.tsx has been updated
const providersPath = path.join(__dirname, 'app', 'providers.tsx');
const providersContent = fs.readFileSync(providersPath, 'utf8');
if (providersContent.includes('ThemeProvider')) {
  console.log('✅ providers.tsx includes ThemeProvider');
} else {
  console.log('❌ providers.tsx missing ThemeProvider');
}

// Check if Navbar.tsx has been updated
const navbarPath = path.join(__dirname, 'components', 'layout', 'Navbar.tsx');
const navbarContent = fs.readFileSync(navbarPath, 'utf8');
if (navbarContent.includes('useTheme')) {
  console.log('✅ Navbar.tsx uses useTheme hook');
} else {
  console.log('❌ Navbar.tsx not updated to use useTheme');
}

console.log('Dark mode implementation test completed.');
