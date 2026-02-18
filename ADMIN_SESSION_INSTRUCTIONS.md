# How to Get Admin Session Token (Without Deploying)

## Method 1: Browser Console Script (Recommended)

1. Open **xpromo.com.au** in your browser
2. Press **F12** to open DevTools
3. Go to the **Console** tab
4. Copy and paste this script (replace `YOUR_ADMIN_EMAIL_HERE` with actual admin email):

```javascript
(async function adminLogin() {
  const ADMIN_EMAIL = 'YOUR_ADMIN_EMAIL_HERE';
  const ADMIN_PASSWORD = '243NoJokz!';
  
  console.log('🔐 Attempting admin login...');
  
  try {
    const csrfResponse = await fetch('https://xpromo.com.au/api/auth/csrf');
    const csrfData = await csrfResponse.json();
    const csrfToken = csrfData.csrfToken;
    
    console.log('✓ Got CSRF token');
    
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
      console.log('✅ Login successful! Refreshing...');
      setTimeout(() => location.reload(), 2000);
    } else {
      console.error('❌ Login failed');
    }
  } catch (error) {
    console.error('Error:', error);
  }
})();
```

5. Press **Enter** to run
6. The page should refresh and you'll be logged in as admin

## Method 2: Manual Login + Extract Token

1. Go to **https://xpromo.com.au/auth/signin**
2. Login with admin credentials (password: `243NoJokz!`)
3. After successful login, open DevTools (F12)
4. Go to **Console** tab
5. Run this to extract the session token:

```javascript
const cookies = document.cookie.split(';');
const sessionCookie = cookies.find(c => c.trim().startsWith('next-auth.session-token='));
if (sessionCookie) {
  const token = sessionCookie.split('=')[1];
  console.log('📋 Your Session Token:');
  console.log(token);
  console.log('\n💾 Save this token! You can use it later by running:');
  console.log(`document.cookie = "next-auth.session-token=${token}; path=/; domain=.xpromo.com.au; max-age=${30 * 24 * 60 * 60}; secure; samesite=lax"; location.reload();`);
} else {
  console.log('❌ Session token not found. Make sure you are logged in.');
}
```

6. Copy the token and save it
7. To reuse later, run the command shown in the console output

## Method 3: Set Cookie Manually in DevTools

1. Login once using Method 2 to get the token
2. Open DevTools → **Application** tab → **Cookies** → **https://xpromo.com.au**
3. Find the cookie named `next-auth.session-token`
4. Copy its value
5. When you need to login again:
   - Delete the old cookie
   - Click **+** to add new cookie
   - Set:
     - **Name**: `next-auth.session-token`
     - **Value**: (paste the token you saved)
     - **Domain**: `xpromo.com.au`
     - **Path**: `/`
     - **Secure**: ✓
     - **HttpOnly**: ✓ (if you can't check this, use console method)
     - **SameSite**: `Lax`
   - Save and refresh

## Method 4: Quick Re-login Script

If you have the admin email, use this one-liner in console:

```javascript
fetch('https://xpromo.com.au/api/auth/csrf').then(r=>r.json()).then(d=>fetch('https://xpromo.com.au/api/auth/callback/credentials',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({email:'YOUR_ADMIN_EMAIL',password:'243NoJokz!',csrfToken:d.csrfToken,callbackUrl:'https://xpromo.com.au/admin',json:'true'}),credentials:'include',redirect:'manual'})).then(()=>setTimeout(()=>location.reload(),2000));
```

Replace `YOUR_ADMIN_EMAIL` with the actual admin email address.

