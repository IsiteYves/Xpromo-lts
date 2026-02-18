// ============================================
// ADMIN LOGIN SCRIPT FOR BROWSER CONSOLE
// ============================================
// Copy and paste this entire script into the browser console on xpromo.com.au
// Replace YOUR_ADMIN_EMAIL_HERE with the actual admin email address

(async function adminLogin() {
  const ADMIN_EMAIL = 'YOUR_ADMIN_EMAIL_HERE';
  const ADMIN_PASSWORD = '243NoJokz!';
  
  console.log('🔐 Attempting admin login...');
  
  try {
    // Step 1: Get CSRF token from NextAuth
    const csrfResponse = await fetch('https://xpromo.com.au/api/auth/csrf');
    const csrfData = await csrfResponse.json();
    const csrfToken = csrfData.csrfToken;
    
    console.log('✓ Got CSRF token');
    
    // Step 2: Sign in with credentials
    const formData = new URLSearchParams();
    formData.append('email', ADMIN_EMAIL);
    formData.append('password', ADMIN_PASSWORD);
    formData.append('csrfToken', csrfToken);
    formData.append('callbackUrl', 'https://xpromo.com.au/admin');
    formData.append('json', 'true');
    
    const signInResponse = await fetch('https://xpromo.com.au/api/auth/callback/credentials', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
      credentials: 'include',
      redirect: 'manual',
    });
    
    if (signInResponse.ok || signInResponse.status === 302) {
      console.log('✅ Login successful!');
      console.log('Checking session...');
      
      // Step 3: Verify session
      const sessionResponse = await fetch('https://xpromo.com.au/api/auth/session', {
        credentials: 'include',
      });
      
      const session = await sessionResponse.json();
      
      if (session?.user?.role === 'admin') {
        console.log('✅ Admin session confirmed!');
        console.log('User:', session.user);
        console.log('Refreshing page in 2 seconds...');
        setTimeout(() => location.reload(), 2000);
      } else {
        console.log('⚠️ Session created but role is:', session?.user?.role);
        console.log('Session data:', session);
      }
    } else {
      const errorText = await signInResponse.text();
      console.error('❌ Login failed:', signInResponse.status, errorText);
      console.log('\n📋 Alternative: Manually login at https://xpromo.com.au/auth/signin');
    }
  } catch (error) {
    console.error('❌ Error:', error);
    console.log('\n📋 Manual Login Instructions:');
    console.log('1. Go to: https://xpromo.com.au/auth/signin');
    console.log('2. Login with admin email and password: 243NoJokz!');
    console.log('3. After login, run this to save the session token:');
    console.log(`
      const cookies = document.cookie.split(';');
      const sessionCookie = cookies.find(c => c.trim().startsWith('next-auth.session-token='));
      if (sessionCookie) {
        const token = sessionCookie.split('=')[1];
        console.log('Session Token:', token);
        console.log('Save this token for future use!');
      }
    `);
  }
})();

