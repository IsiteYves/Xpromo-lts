// ============================================
// COMPLETE ADMIN LOGIN SCRIPT FOR BROWSER CONSOLE
// ============================================
// 1. First run: npm run find-admin (to get admin email)
// 2. Replace ADMIN_EMAIL below with the email from step 1
// 3. Copy this entire script into browser console on xpromo.com.au
// 4. Press Enter

(async function completeAdminLogin() {
  const ADMIN_EMAIL = 'REPLACE_WITH_ADMIN_EMAIL'; // Get this from: npm run find-admin
  const ADMIN_PASSWORD = '243NoJokz!';
  
  console.log('🔐 Starting admin login process...\n');
  
  try {
    // Step 1: Get CSRF token
    console.log('Step 1: Getting CSRF token...');
    const csrfResponse = await fetch('https://xpromo.com.au/api/auth/csrf', {
      credentials: 'include'
    });
    
    if (!csrfResponse.ok) {
      throw new Error(`CSRF request failed: ${csrfResponse.status}`);
    }
    
    const csrfData = await csrfResponse.json();
    console.log('✓ CSRF token obtained:', csrfData.csrfToken.substring(0, 20) + '...');
    
    // Step 2: Attempt login
    console.log('\nStep 2: Attempting login...');
    const loginFormData = new URLSearchParams({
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
      body: loginFormData.toString(),
      credentials: 'include',
      redirect: 'manual'
    });
    
    console.log('Login response status:', loginResponse.status);
    
    const loginData = await loginResponse.json().catch(() => null);
    console.log('Login response data:', loginData);
    
    if (!loginResponse.ok && loginResponse.status !== 302) {
      const errorText = await loginResponse.text();
      console.error('❌ Login failed:', errorText);
      throw new Error('Login failed');
    }
    
    console.log('✓ Login request completed');
    
    // Step 3: Wait a bit for cookie to be set
    console.log('\nStep 3: Waiting for session cookie to be set...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Step 4: Check if session cookie was set
    console.log('\nStep 4: Checking cookies...');
    const cookies = document.cookie.split(';').map(c => c.trim());
    const sessionCookie = cookies.find(c => c.startsWith('next-auth.session-token='));
    
    if (sessionCookie) {
      console.log('✓ Session cookie found!');
      const token = sessionCookie.split('=')[1];
      console.log('Token preview:', token.substring(0, 50) + '...');
    } else {
      console.log('⚠️ Session cookie not found in document.cookie');
      console.log('All cookies:', cookies);
    }
    
    // Step 5: Verify session via API
    console.log('\nStep 5: Verifying session via API...');
    const sessionResponse = await fetch('https://xpromo.com.au/api/auth/session', {
      credentials: 'include'
    });
    
    const session = await sessionResponse.json();
    console.log('Session response:', session);
    
    if (session?.user) {
      console.log('\n✅ SUCCESS! Session verified:');
      console.log('  User:', session.user.email);
      console.log('  Role:', session.user.role);
      console.log('  ID:', session.user.id);
      
      if (session.user.role === 'admin') {
        console.log('\n🎉 Admin session confirmed! Redirecting...');
        setTimeout(() => {
          window.location.href = 'https://xpromo.com.au/admin';
        }, 1000);
      } else {
        console.log('\n⚠️ Logged in but role is:', session.user.role);
        console.log('You may need to check the user role in database.');
      }
    } else {
      console.error('\n❌ Session verification failed!');
      console.log('Session data:', session);
      console.log('\nTroubleshooting:');
      console.log('1. Check if cookies are enabled');
      console.log('2. Check if you\'re on the correct domain (xpromo.com.au)');
      console.log('3. Try in incognito/private window');
      console.log('4. Check browser console for CORS errors');
    }
    
  } catch (error) {
    console.error('\n❌ Error during login:', error);
    console.log('\n📋 Manual Login:');
    console.log('1. Go to: https://xpromo.com.au/auth/signin');
    console.log(`2. Email: ${ADMIN_EMAIL}`);
    console.log(`3. Password: ${ADMIN_PASSWORD}`);
    console.log('4. After login, check Application → Cookies for session token');
  }
})();

