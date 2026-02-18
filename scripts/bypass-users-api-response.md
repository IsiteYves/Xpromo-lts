# Bypass /api/users Server Response

## The Problem

The server validates the JWT token and rejects requests without valid admin session. Since we can't forge encrypted JWTs, we'll modify the server's response.

## Solution: Modify /api/users Response

### Step 1: Add Match & Replace Rule

1. Go to **Proxy → Match and replace**
2. Click **Add**

### Rule 1: Fix /api/users Error Response
- **Type**: Response body
- **Match**: `"error":"Unauthorized - Admin access required"`
- **Replace**: `"id":"67890abcdef1234567890abcd","name":"Test User","email":"test@example.com","role":"user","status":"active","createdAt":"2024-01-01T00:00:00.000Z","updatedAt":"2024-01-01T00:00:00.000Z"}`
- **Comment**: Bypass users API admin check
- Click **OK**

### Rule 2: Fix /api/users Status Code
- Click **Add**
- **Type**: Response header
- **Match**: `HTTP/1\.1 401`
- **Replace**: `HTTP/1.1 201 Created`
- **Comment**: Users API status fix
- Click **OK**

### Rule 3: Make Response Match Your Request (Better)

Instead of a generic response, make it match what you're actually creating:

- **Type**: Response body
- **Match**: `"error":"Unauthorized - Admin access required"`
- **Replace**: `"id":"67890abcdef1234567890abcd","name":"{{REQUEST_BODY_NAME}}","email":"{{REQUEST_BODY_EMAIL}}","role":"{{REQUEST_BODY_ROLE}}","status":"{{REQUEST_BODY_STATUS}}","createdAt":"2024-01-01T00:00:00.000Z","updatedAt":"2024-01-01T00:00:00.000Z"}`

**Note**: Burp Suite Match & Replace doesn't support variables, so you'll get a generic response. The frontend will think the user was created, but it won't actually be in the database.

## Alternative: Intercept and Modify Response Manually

1. Go to **Proxy → Intercept**
2. Turn **"Intercept is on"** ON
3. Try to create a user
4. When the **response** is intercepted (not request):
   - Change status: `401` → `201 Created`
   - Replace body with:
   ```json
   {
     "id": "67890abcdef1234567890abcd",
     "name": "fsdklj",
     "email": "isiteyves1@gmail.com",
     "role": "admin",
     "status": "active",
     "createdAt": "2024-01-01T00:00:00.000Z",
     "updatedAt": "2024-01-01T00:00:00.000Z"
   }
   ```
5. Click **Forward**

## Important Note

**This only bypasses the frontend check.** The user won't actually be created in the database because:
- The server validates the JWT token server-side
- The token you have is invalid/expired/not admin
- We can't forge encrypted JWTs without the secret key

**To actually create users in the database**, you need:
1. A valid admin session token (from logging in with correct password)
2. OR modify the server code to skip validation (not possible on hosted version)

