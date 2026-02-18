# NextAuth Login Response Examples

## Typical Successful Login Response

When you call `/api/auth/callback/credentials` with `json=true`, NextAuth returns:

### Response Structure:

```json
{
  "url": "https://xpromo.com.au/admin",
  "ok": true,
  "status": 200,
  "statusText": "OK"
}
```

### Full HTTP Response Details:

```
Status: 200 OK
Content-Type: application/json
Set-Cookie: next-auth.session-token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000
Set-Cookie: next-auth.csrf-token=abc123...; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600

Response Body:
{
  "url": "https://xpromo.com.au/admin",
  "ok": true,
  "status": 200
}
```

### Without `json=true` (Default Behavior):

```
Status: 302 Found
Location: https://xpromo.com.au/admin
Set-Cookie: next-auth.session-token=...; Path=/; HttpOnly; Secure; SameSite=Lax
Set-Cookie: next-auth.csrf-token=...; Path=/; HttpOnly; Secure; SameSite=Lax

Response Body: (empty or HTML redirect page)
```

## Complete Example Response Object

```javascript
{
  // Response object properties
  ok: true,
  status: 200,
  statusText: "OK",
  headers: {
    "content-type": "application/json",
    "set-cookie": [
      "next-auth.session-token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY3ODkwYWJjZGVmMTIzNDU2Iiwicm9sZSI6ImFkbWluIiwibmFtZSI6IkFkbWluIFVzZXIiLCJlbWFpbCI6ImFkbWluQGV4YW1wbGUuY29tIiwiaWF0IjoxNzM1MDAwMDAwLCJleHAiOjE3MzU3MjgwMDB9.signature; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000",
      "next-auth.csrf-token=abc123def456; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600"
    ]
  },
  
  // Parsed JSON body (when json=true)
  body: {
    url: "https://xpromo.com.au/admin",
    ok: true,
    status: 200
  },
  
  // Redirect URL (when json=false or not set)
  redirected: false,
  url: "https://xpromo.com.au/api/auth/callback/credentials"
}
```

## Failed Login Response

```json
{
  "error": "CredentialsSignin",
  "ok": false,
  "status": 401,
  "url": null
}
```

## Session Token Structure (JWT Payload)

The `next-auth.session-token` cookie contains a JWT with this structure:

```json
{
  "id": "67890abcdef123456",
  "role": "admin",
  "name": "Admin User",
  "email": "admin@example.com",
  "iat": 1735000000,
  "exp": 1735728000
}
```

## Testing the Response

Run this in browser console to see actual response:

```javascript
fetch('https://xpromo.com.au/api/auth/csrf')
  .then(r => r.json())
  .then(csrf => {
    return fetch('https://xpromo.com.au/api/auth/callback/credentials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        email: 'YOUR_ADMIN_EMAIL',
        password: '243NoJokz!',
        csrfToken: csrf.csrfToken,
        callbackUrl: 'https://xpromo.com.au/admin',
        json: 'true'
      }),
      credentials: 'include'
    });
  })
  .then(async response => {
    console.log('Status:', response.status);
    console.log('Headers:', Object.fromEntries(response.headers));
    const data = await response.json();
    console.log('Body:', data);
  });
```

