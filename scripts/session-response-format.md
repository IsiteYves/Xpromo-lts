# NextAuth Session Endpoint Response Format

## For `/api/auth/session` (NextAuth Built-in Endpoint)

When intercepting `/api/auth/session` in Burp Suite, modify the response to:

### Complete Response:

**Status Code:** `200 OK`

**Response Body:**
```json
{
  "user": {
    "id": "67890abcdef1234567890abcd",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin",
    "image": null
  },
  "expires": "2024-12-31T23:59:59.999Z"
}
```

### Minimal Required Format:

```json
{
  "user": {
    "id": "67890abcdef1234567890abcd",
    "email": "YOUR_ADMIN_EMAIL",
    "name": "Admin",
    "role": "admin"
  },
  "expires": "2024-12-31T23:59:59.999Z"
}
```

## Important Fields:

1. **`user.id`** - MongoDB ObjectId format (24 hex characters)
2. **`user.email`** - Your admin email address
3. **`user.role`** - Must be `"admin"` (string, not boolean)
4. **`user.name`** - Display name
5. **`expires`** - ISO 8601 date string

## Why This Format?

The frontend code checks:
```javascript
session?.user?.role === "admin"  // Must be exactly "admin"
```

And uses:
```javascript
session.user.id      // For user identification
session.user.email   // For display
session.user.name    // For display
```

## Complete Burp Suite Response:

```
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 156

{
  "user": {
    "id": "67890abcdef1234567890abcd",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin",
    "image": null
  },
  "expires": "2024-12-31T23:59:59.999Z"
}
```

## Notes:

- The `role` field is critical - it must be the string `"admin"` (case-sensitive)
- The `id` should be a valid MongoDB ObjectId (24 hex characters)
- The `expires` field is required by NextAuth
- `image` can be `null` or omitted

