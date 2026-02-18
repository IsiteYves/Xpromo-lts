# JWT Token Decode & Modify Tools

## Your Token Analysis

Your token: `eyJhbGciOiJkaXIiLCJlbmMiOiJBMjU2R0NNIn0...`

This is an **encrypted JWT (JWE)** from NextAuth, not a standard signed JWT.

**Header decodes to:**
```json
{
  "alg": "dir",
  "enc": "A256GCM"
}
```

This means:
- **Algorithm**: Direct encryption (dir)
- **Encryption**: AES-256-GCM
- **Status**: Encrypted with NEXTAUTH_SECRET

## ⚠️ Problem: You Can't Decrypt Without Secret

To decrypt and modify this token, you need:
- The `NEXTAUTH_SECRET` from the server's environment variables
- Without it, the token cannot be decrypted or modified

## Tools to Try

### 1. Online JWT Decoders (Won't Work - Token is Encrypted)

- https://jwt.io (won't decrypt, only shows structure)
- https://token.dev (won't decrypt encrypted tokens)

### 2. Node.js Script (Requires NEXTAUTH_SECRET)

```javascript
// You need NEXTAUTH_SECRET from server
const { jwtDecrypt } = require('jose');

const token = "YOUR_TOKEN_HERE";
const secret = "YOUR_NEXTAUTH_SECRET_HERE";

const { payload } = await jwtDecrypt(token, secret);
console.log(payload);
```

### 3. Browser Console (Check Current Session)

Instead of decoding the token, check what the session contains:

```javascript
// In browser console on xpromo.com.au
fetch('/api/auth/session', { credentials: 'include' })
  .then(r => r.json())
  .then(session => {
    console.log('Current Session:', session);
    console.log('User Role:', session.user?.role);
    console.log('User ID:', session.user?.id);
  });
```

## Better Approach: Get a Valid Admin Token

Instead of modifying the token, get a valid admin session token:

### Method 1: Login as Admin (If You Have Password)

1. Login with admin credentials
2. Extract token:
```javascript
const token = document.cookie.split(';')
  .find(c => c.includes('next-auth.session-token'))
  .split('=')[1];
console.log('Admin Token:', token);
```

### Method 2: Use Your Bypassed Session

Since you already bypassed login:
1. Check if your current session has admin role:
```javascript
fetch('/api/auth/session', { credentials: 'include' })
  .then(r => r.json())
  .then(s => console.log('Role:', s.user?.role));
```

2. If it shows "admin", extract the token and use it
3. If it doesn't, you need to modify the `/api/auth/session` response to return admin role

## Modify Token in Burp Suite (If You Have Secret)

If you have NEXTAUTH_SECRET:

1. Decrypt the token to see payload
2. Modify the `role` field to `"admin"`
3. Re-encrypt with the same secret
4. Use the new token in requests

But this requires access to the server's environment variables.

## Recommended: Use Match & Replace on Session Response

Instead of modifying the token, modify the `/api/auth/session` response:

1. In Burp Suite → Match and Replace
2. Match: `"role":"user"` or `"role":null`
3. Replace: `"role":"admin"`
4. This makes the server think you're admin for that session

Then extract the token from that session and use it in subsequent requests.

