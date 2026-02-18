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

async function findAdminEmail() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      console.error('❌ MONGODB_URI not found in .env.local');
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

    console.log('\n✅ Admin User Found:');
    console.log('='.repeat(60));
    console.log(`Email: ${adminUser.email}`);
    console.log(`Name: ${adminUser.name}`);
    console.log(`ID: ${adminUser._id}`);
    console.log('='.repeat(60));
    console.log('\n📋 Use this email in the browser console script!');

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error);
    try {
      await mongoose.disconnect();
    } catch (e) {
    }
  }
}

findAdminEmail();

