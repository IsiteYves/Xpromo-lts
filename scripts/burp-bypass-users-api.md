# Bypass /api/users Server-Side Validation

## The Problem

The server checks:
```javascript
const session = await getServerSession(authOptions);
if (!session?.user?.id || session?.user?.role !== 'admin') {
  return { error: 'Unauthorized - Admin access required' }, status: 401
}
```

This validates the JWT token server-side, so modifying responses won't actually create users.

## Solution 1: Modify Request Cookie (If You Have Valid Admin Token)

### Step 1: Get Valid Admin Session Token

1. Login as admin once (with correct password) to get a valid token
2. In browser DevTools → Application → Cookies, copy `next-auth.session-token`
3. Save this token

### Step 2: Intercept POST Request to /api/users

1. In Burp Suite, go to **Proxy → Intercept**
2. Turn **"Intercept is on"** (blue button)
3. Try to create a user in the UI
4. When request is intercepted, go to **Request** tab
5. Find the `Cookie:` header
6. Replace the `next-auth.session-token` value with your saved admin token
7. **Forward** the request

This will make the server accept you as admin.

## Solution 2: Modify Response (Frontend Only - Won't Actually Create User)

If you just want to test frontend behavior:

1. Go to **Proxy → Match and replace**
2. Click **Add**
3. Configure:
   - **Type**: Response body
   - **Match**: `"error":"Unauthorized - Admin access required"`
   - **Replace**: `"id":"67890abcdef1234567890abcd","name":"Test User","email":"test@example.com","role":"user","status":"active","createdAt":"2024-01-01T00:00:00.000Z","updatedAt":"2024-01-01T00:00:00.000Z"}`
   - **Comment**: Bypass users API admin check
4. Click **OK**

5. Also add rule for status code:
   - **Type**: Response header
   - **Match**: `HTTP/1\.1 401`
   - **Replace**: `HTTP/1.1 201 Created`
   - **Comment**: Users API status fix

**Note**: This only makes the frontend think it worked. The user won't actually be created in the database.

## Solution 3: Test Server-Side with Valid Token

### Get Admin Token First:

1. Login as admin (you need the password for this)
2. In browser console, run:
```javascript
const token = document.cookie.split(';').find(c => c.includes('next-auth.session-token')).split('=')[1];
console.log('Admin Token:', token);
// Copy this token
```

### Then Use Token in Burp Suite:

1. Intercept POST to `/api/users`
2. Modify Cookie header:
   ```
   Cookie: next-auth.session-token=YOUR_ADMIN_TOKEN_HERE; other-cookies...
   ```
3. Forward request
4. Server will validate the token and create the user

## Solution 4: Test Without Valid Token (Response Modification Only)

If you can't get a valid admin token, you can only test frontend behavior:

1. Use Match & Replace to modify `/api/users` responses
2. This tests if the frontend accepts fake success responses
3. But the user won't actually be created in the database

## Recommended Approach

**For real server-side testing:**
- Get a valid admin session token first
- Use it in the Cookie header of requests
- This actually bypasses server-side validation

**For frontend testing only:**
- Use Match & Replace to modify responses
- This tests UI behavior but not actual functionality
