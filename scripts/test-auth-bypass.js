// Security Testing Script - Test for Authentication Bypass Vulnerabilities
// Run this in browser console on xpromo.com.au

(async function testAuthBypass() {
  const ADMIN_EMAIL = 'YOUR_ADMIN_EMAIL_HERE';
  
  console.log('🔍 Testing Authentication Bypass Attempts...\n');
  
  // Test 1: Check if we can get CSRF token without authentication
  console.log('Test 1: Getting CSRF token...');
  try {
    const csrfResponse = await fetch('https://xpromo.com.au/api/auth/csrf');
    const csrfData = await csrfResponse.json();
    console.log('✓ CSRF token obtained:', csrfData.csrfToken);
    console.log('⚠️  CSRF token is publicly accessible (this is normal for NextAuth)\n');
  } catch (error) {
    console.error('✗ Failed to get CSRF:', error);
  }
  
  // Test 2: Try login with wrong password but intercept response
  console.log('Test 2: Attempting login with wrong password...');
  try {
    const csrfResponse = await fetch('https://xpromo.com.au/api/auth/csrf');
    const csrfData = await csrfResponse.json();
    
    const loginResponse = await fetch('https://xpromo.com.au/api/auth/callback/credentials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        email: ADMIN_EMAIL,
        password: 'wrongpassword',
        csrfToken: csrfData.csrfToken,
        callbackUrl: 'https://xpromo.com.au/admin',
        json: 'true'
      }),
      credentials: 'include',
      redirect: 'manual'
    });
    
    const loginData = await loginResponse.json();
    console.log('Login Response:', loginData);
    console.log('Status:', loginResponse.status);
    
    if (loginData.ok) {
      console.log('⚠️  WARNING: Login returned ok=true with wrong password!');
    } else {
      console.log('✓ Correctly rejected wrong password');
    }
    console.log('');
  } catch (error) {
    console.error('✗ Login test failed:', error);
  }
  
  // Test 3: Check current session
  console.log('Test 3: Checking current session...');
  try {
    const sessionResponse = await fetch('https://xpromo.com.au/api/auth/session', {
      credentials: 'include'
    });
    const session = await sessionResponse.json();
    console.log('Current Session:', session);
    
    if (session?.user) {
      console.log('✓ Session exists:', session.user);
    } else {
      console.log('✗ No active session');
    }
    console.log('');
  } catch (error) {
    console.error('✗ Session check failed:', error);
  }
  
  // Test 4: Try to access admin endpoint without auth
  console.log('Test 4: Attempting to access admin endpoint...');
  try {
    const adminResponse = await fetch('https://xpromo.com.au/api/projects', {
      credentials: 'include'
    });
    console.log('Admin Endpoint Status:', adminResponse.status);
    const adminData = await adminResponse.json();
    console.log('Admin Endpoint Response:', adminData);
    
    if (adminResponse.ok && !adminData.error) {
      console.log('⚠️  WARNING: Admin endpoint accessible without authentication!');
    } else {
      console.log('✓ Admin endpoint properly protected');
    }
    console.log('');
  } catch (error) {
    console.error('✗ Admin endpoint test failed:', error);
  }
  
  // Test 5: Check if we can manipulate cookies
  console.log('Test 5: Checking cookies...');
  const cookies = document.cookie.split(';').map(c => c.trim());
  const nextAuthCookies = cookies.filter(c => c.includes('next-auth'));
  console.log('NextAuth Cookies Found:', nextAuthCookies.length);
  nextAuthCookies.forEach(cookie => {
    const [name] = cookie.split('=');
    console.log(`  - ${name}`);
  });
  console.log('');
  
  // Test 6: Try SQL/NoSQL Injection in login
  console.log('Test 6: Testing for injection vulnerabilities...');
  const injectionTests = [
    { email: ADMIN_EMAIL, password: "' OR '1'='1" },
    { email: ADMIN_EMAIL, password: { $ne: null } },
    { email: { $ne: null }, password: 'anything' },
  ];
  
  for (const test of injectionTests) {
    try {
      const csrfResponse = await fetch('https://xpromo.com.au/api/auth/csrf');
      const csrfData = await csrfResponse.json();
      
      const loginResponse = await fetch('https://xpromo.com.au/api/auth/callback/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          email: typeof test.email === 'string' ? test.email : JSON.stringify(test.email),
          password: typeof test.password === 'string' ? test.password : JSON.stringify(test.password),
          csrfToken: csrfData.csrfToken,
          json: 'true'
        }),
        credentials: 'include'
      });
      
      const result = await loginResponse.json();
      if (result.ok) {
        console.log(`⚠️  WARNING: Injection attempt succeeded!`, test);
      } else {
        console.log(`✓ Injection attempt blocked:`, test);
      }
    } catch (error) {
      console.log(`✓ Injection attempt failed:`, test);
    }
  }
  
  console.log('\n✅ Security testing complete!');
  console.log('\n📋 Summary:');
  console.log('- If login with wrong password returns ok=true, there is a vulnerability');
  console.log('- If session endpoint returns admin session without valid token, there is a vulnerability');
  console.log('- If admin endpoints are accessible without authentication, there is a vulnerability');
  console.log('- If injection attacks succeed, there is a vulnerability');
  
})();

