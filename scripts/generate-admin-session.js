const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    image: { type: String },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    status: { type: String, enum: ["active", "inactive"], default: "active" }
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

async function generateAdminSession() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    const nextAuthSecret = process.env.NEXTAUTH_SECRET;

    if (!mongoUri) {
      console.error('❌ MONGODB_URI not found in .env.local');
      return;
    }

    if (!nextAuthSecret) {
      console.error('❌ NEXTAUTH_SECRET not found in .env.local');
      return;
    }

    await mongoose.connect(mongoUri);
    console.log('✓ Connected to MongoDB');

    const adminUser = await User.findOne({ role: 'admin' });
    
    if (!adminUser) {
      console.error('❌ No admin user found in database');
      await mongoose.disconnect();
      return;
    }

    console.log(`✓ Found admin user: ${adminUser.email} (ID: ${adminUser._id})`);

    const tokenPayload = {
      id: adminUser._id.toString(),
      role: 'admin',
      name: adminUser.name,
      email: adminUser.email,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60),
    };

    const sessionToken = jwt.sign(tokenPayload, nextAuthSecret, {
      algorithm: 'HS256',
    });

    console.log('\n✅ Admin Session Token Generated!\n');
    console.log('='.repeat(80));
    console.log('COOKIE NAME: next-auth.session-token');
    console.log('='.repeat(80));
    console.log('\nCOOKIE VALUE:');
    console.log(sessionToken);
    console.log('\n' + '='.repeat(80));
    console.log('\n📋 INSTRUCTIONS TO SET IN BROWSER:\n');
    console.log('1. Open xpromo.com.au in your browser');
    console.log('2. Press F12 to open DevTools');
    console.log('3. Go to "Application" tab (Chrome) or "Storage" tab (Firefox)');
    console.log('4. In the left sidebar, expand "Cookies"');
    console.log('5. Click on "https://xpromo.com.au"');
    console.log('6. Click the "+" button to add a new cookie');
    console.log('7. Set the following:');
    console.log('   - Name: next-auth.session-token');
    console.log('   - Value: (paste the token above)');
    console.log('   - Domain: xpromo.com.au');
    console.log('   - Path: /');
    console.log('   - Secure: ✓ (checked)');
    console.log('   - HttpOnly: ✓ (checked)');
    console.log('   - SameSite: Lax');
    console.log('   - Expires: (set to 30 days from now)');
    console.log('8. Save the cookie');
    console.log('9. Refresh the page');
    console.log('10. You should now be logged in as admin!\n');
    console.log('='.repeat(80));
    console.log('\n⚠️  Note: If HttpOnly is checked, you cannot edit it via DevTools.');
    console.log('   You may need to use a browser extension like "Cookie Editor"');
    console.log('   or set it programmatically via console (see alternative method below).\n');

    console.log('ALTERNATIVE METHOD (Browser Console):');
    console.log('='.repeat(80));
    console.log('Run this in the browser console on xpromo.com.au:\n');
    console.log(`document.cookie = "next-auth.session-token=${sessionToken}; path=/; domain=.xpromo.com.au; max-age=${30 * 24 * 60 * 60}; secure; samesite=lax";`);
    console.log('location.reload();\n');

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error generating admin session:', error);
    try {
      await mongoose.disconnect();
    } catch (e) {
    }
  }
}

generateAdminSession();

