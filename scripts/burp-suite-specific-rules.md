# Burp Suite Match & Replace Rules - URL Specific

## Step 1: Turn Off Intercept
- Click "Intercept is on" button to turn it OFF (gray)

## Step 2: Go to Proxy Settings → Match and Replace

## Step 3: Add Rules (URL-Specific)

### Rule 1: Fix /callback/credentials Response Body
- **Type**: Response body
- **Match**: `"error":"CredentialsSignin"`
- **Replace**: `"ok": true, "status": 200, "url": "https://xpromo.com.au/admin"`
- **Comment**: Bypass login credentials
- **Enable**: ✓

### Rule 2: Fix /callback/credentials Status Code
- **Type**: Response header
- **Match**: `HTTP/1\.1 401`
- **Replace**: `HTTP/1.1 200 OK`
- **Comment**: Login status fix
- **Enable**: ✓

### Rule 3: Fix /session Response Body
- **Type**: Response body
- **Match**: `"user":null`
- **Replace**: `"user":{"id":"67890abcdef1234567890abcd","email":"YOUR_ADMIN_EMAIL","name":"Admin","role":"admin","image":null}`
- **Comment**: Session bypass
- **Enable**: ✓

### Rule 4: Fix /session-check Response Body
- **Type**: Response body
- **Match**: `"authenticated":false`
- **Replace**: `"authenticated":true,"user":{"id":"67890abcdef1234567890abcd","email":"YOUR_ADMIN_EMAIL","name":"Admin","role":"admin"},"session":{"user":{"id":"67890abcdef1234567890abcd","email":"YOUR_ADMIN_EMAIL","name":"Admin","role":"admin","image":null},"expires":"2024-12-31T23:59:59.999Z"}`
- **Comment**: Session-check bypass
- **Enable**: ✓

### Rule 5: Fix /session-check Status Code
- **Type**: Response header
- **Match**: `HTTP/1\.1 401`
- **Replace**: `HTTP/1.1 200 OK`
- **Comment**: Session-check status
- **Enable**: ✓

## Alternative: Use Intercept Rules for URL Filtering

If Match & Replace doesn't work with URL filtering, use Intercept rules:

1. Go to **Proxy → Options → Intercept Client Requests**
2. Click **Add**
3. Set:
   - **Match type**: URL matches regex
   - **URL**: `.*/(callback/credentials|session|session-check).*`
   - **Action**: **Do not intercept** (uncheck)
4. This ensures only these 3 endpoints are intercepted

Then manually modify them when they appear in Intercept tab.

