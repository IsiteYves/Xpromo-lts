// Run this script in the browser console on xpromo.com.au
// Copy and paste the entire script into the console and press Enter

(async function createAdminSession() {
  console.log('🔐 Generating admin session...');
  
  try {
    // First, try to sign in with credentials
    const response = await fetch('https://xpromo.com.au/api/auth/callback/credentials', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        email: 'YOUR_ADMIN_EMAIL_HERE', // Replace with actual admin email
        password: '243NoJokz!',
        redirect: 'false',
        json: 'true',
      }),
      credentials: 'include',
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Login successful!');
      console.log('Session should be set automatically.');
      console.log('Refreshing page...');
      setTimeout(() => location.reload(), 1000);
      return;
    }

    // If that doesn't work, try the signin endpoint
    const signInResponse = await fetch('https://xpromo.com.au/api/auth/signin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        email: 'YOUR_ADMIN_EMAIL_HERE', // Replace with actual admin email
        password: '243NoJokz!',
        redirect: 'false',
        json: 'true',
      }),
      credentials: 'include',
    });

    if (signInResponse.ok) {
      console.log('✅ Sign in successful!');
      console.log('Refreshing page...');
      setTimeout(() => location.reload(), 1000);
      return;
    }

    console.error('❌ Login failed. Trying alternative method...');
    
    // Alternative: Directly set session using NextAuth's session endpoint
    const sessionResponse = await fetch('https://xpromo.com.au/api/auth/session', {
      credentials: 'include',
    });
    
    console.log('Current session:', await sessionResponse.json());
    
  } catch (error) {
    console.error('Error:', error);
    console.log('\n📋 Manual Method:');
    console.log('1. Go to https://xpromo.com.au/auth/signin');
    console.log('2. Login with admin credentials');
    console.log('3. After login, check Application → Cookies for "next-auth.session-token"');
    console.log('4. Copy that cookie value for future use');
  }
})();

