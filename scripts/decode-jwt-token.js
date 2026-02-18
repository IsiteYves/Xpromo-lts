// JWT Token Decoder and Analyzer
// Run this in browser console or Node.js

const token = "eyJhbGciOiJkaXIiLCJlbmMiOiJBMjU2R0NNIn0..vnMxyfQLeA5A8h3t.udzwxgEysN57nY04eWqij8oIbT6FSvG48UZuRtyKvpn8b41FX47SSrlxbpApXPHbYHxjOJAt3OIwRqIshXjT0xqJthXC1fA79aDWsAHSbO5ncwvJyJkKmAsipA8BvjLiCQ39FVBQI0lHGaYgqSK_D4ZxWgbnX5FjTD-tm0TcCwAXaIkO_bkYvTvDS5W9VfzI7BQtSK-SgnRVZzP2NAdOyvZqr3FUaQfanPvhc72BuCNmSrNt9S6IUG7BuFbS2cCaTvn230RffgYmYMfKTqGvphSBv7lpIvev-H3cm3i7AA.gh-8WeYBGguSBedLGif7Kw";

console.log("🔍 Analyzing JWT Token...\n");

// Split token into parts
const parts = token.split('.');
console.log("Token Parts:", parts.length);
console.log("");

// Decode header (first part - base64)
try {
  const header = JSON.parse(atob(parts[0]));
  console.log("📋 Header (Algorithm & Encryption):");
  console.log(JSON.stringify(header, null, 2));
  console.log("");
  
  if (header.alg === "dir" && header.enc) {
    console.log("⚠️  This is an ENCRYPTED JWT (JWE), not a signed JWT!");
    console.log("⚠️  Encryption Algorithm:", header.enc);
    console.log("⚠️  To decrypt, you need NEXTAUTH_SECRET");
    console.log("");
  }
} catch (e) {
  console.log("Could not decode header:", e.message);
}

// Try to decode payload (won't work if encrypted)
try {
  if (parts[1] && parts[1].length > 0) {
    const payload = JSON.parse(atob(parts[1]));
    console.log("📦 Payload (Decoded):");
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log("📦 Payload: [Encrypted - cannot decode without secret]");
  }
} catch (e) {
  console.log("📦 Payload: [Encrypted - cannot decode without NEXTAUTH_SECRET]");
}

console.log("\n");
console.log("🔐 To Decrypt This Token:");
console.log("1. You need the NEXTAUTH_SECRET from the server");
console.log("2. Use a JWE decryption tool");
console.log("3. Or use NextAuth's built-in decryption");
console.log("");
console.log("💡 Alternative: Create a new token with admin role");
console.log("   - You'll need NEXTAUTH_SECRET to encrypt it");
console.log("   - Or use a valid admin session token");

