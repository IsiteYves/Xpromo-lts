// Test script to see what NextAuth returns on successful login
// Run this in browser console on xpromo.com.au

(async function testLoginResponse() {
  const ADMIN_EMAIL = 'YOUR_ADMIN_EMAIL_HERE';
  const ADMIN_PASSWORD = '243NoJokz!';
  
  console.log('🔍 Testing NextAuth Login Response...\n');
  
  try {
    // Step 1: Get CSRF token
    console.log('Step 1: Getting CSRF token...');
    const csrfResponse = await fetch('https://xpromo.com.au/api/auth/csrf');
    const csrfData = await csrfResponse.json();
    console.log('CSRF Response:', csrfData);
    console.log('CSRF Token:', csrfData.csrfToken);
    console.log('');
    
    // Step 2: Attempt login with json=true to see JSON response
    console.log('Step 2: Attempting login with json=true...');
    const formData = new URLSearchParams({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      csrfToken: csrfData.csrfToken,
      callbackUrl: 'https://xpromo.com.au/admin',
      json: 'true'
    });
    
    const loginResponse = await fetch('https://xpromo.com.au/api/auth/callback/credentials', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
      credentials: 'include',
      redirect: 'manual'
    });
    
    console.log('Login Response Status:', loginResponse.status);
    console.log('Login Response Headers:');
    loginResponse.headers.forEach((value, key) => {
      console.log(`  ${key}: ${value}`);
    });
    console.log('');
    
    // Try to get response body
    const contentType = loginResponse.headers.get('content-type');
    console.log('Content-Type:', contentType);
    console.log('');
    
    let responseBody;
    if (contentType && contentType.includes('application/json')) {
      responseBody = await loginResponse.json();
      console.log('Response Body (JSON):');
      console.log(JSON.stringify(responseBody, null, 2));
    } else {
      responseBody = await loginResponse.text();
      console.log('Response Body (Text):');
      console.log(responseBody);
    }
    console.log('');
    
    // Step 3: Check session after login attempt
    console.log('Step 3: Checking session...');
    const sessionResponse = await fetch('https://xpromo.com.au/api/auth/session', {
      credentials: 'include'
    });
    const session = await sessionResponse.json();
    console.log('Session Response:');
    console.log(JSON.stringify(session, null, 2));
    console.log('');
    
    // Step 4: Check cookies
    console.log('Step 4: Checking cookies...');
    const cookies = document.cookie.split(';').map(c => c.trim());
    const nextAuthCookies = cookies.filter(c => c.includes('next-auth'));
    console.log('NextAuth Cookies:');
    nextAuthCookies.forEach(cookie => {
      const [name, value] = cookie.split('=');
      console.log(`  ${name}: ${value.substring(0, 50)}...`);
    });
    
    console.log('\n✅ Test Complete!');
    console.log('\nSummary:');
    console.log(`- Login Status: ${loginResponse.status}`);
    console.log(`- Session Exists: ${session?.user ? 'Yes' : 'No'}`);
    console.log(`- User Role: ${session?.user?.role || 'N/A'}`);
    console.log(`- User Email: ${session?.user?.email || 'N/A'}`);
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
})();

