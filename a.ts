// scripts/fix-brands.ts

import mongoose from 'mongoose';
import Product from './models/Product'; // Adjust the path if your models are elsewhere
import  './models/Brand'; // Adjust the path if your models are elsewhere
import './models/Category'; // Adjust the path if your models are elsewhere

// =============================================================================
// == IMPORTANT SECURITY NOTICE ================================================
// =============================================================================
// 1. GET THE NEW, SECURED connection string from your admin.
// 2. PASTE it here.
// 3. DO NOT COMMIT this file with the real connection string to your repository.
// =============================================================================
const MONGODB_URI = 'mongodb+srv://development_user:AjAsh3m26DGSfJ13@xpromo-prod.rnrbcgc.mongodb.net/xpromo';

async function runFix() {
  if (MONGODB_URI.includes('YOUR_NEW_SECURE_PASSWORD')) {
    console.error('\n❌ ERROR: Please replace "YOUR_NEW_SECURE_PASSWORD" in the script with your actual new database password.\n');
    process.exit(1);
  }

  console.log('Starting the brand field fix script...');

  try {
    // 1. Connect to the database
    console.log('Connecting to the database...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Successfully connected to the database.');

    // 2. Find and update the documents using the NATIVE driver to bypass Mongoose casting
    console.log('Searching for products with an empty string ("") in the brand field...');
    
    // =====================================================================
    // == THIS IS THE CORRECTED LINE =======================================
    // =====================================================================
    // We use .collection to get the raw MongoDB collection, which avoids
    // Mongoose's schema casting on the query.
    const result = await Product.collection.updateMany(
      { brand: "" }, // The native driver will search for a literal empty string
      { $set: { brand: null } }
    );
    // =====================================================================

    // 3. Report the result
    console.log('\n--- Update Complete ---');
    // The native driver returns a slightly different result object structure
    console.log(`Acknowledged: ${result.acknowledged}`);
    console.log(`Documents Matched: ${result.matchedCount}`);
    console.log(`Documents Modified: ${result.modifiedCount}`);

    if (result.matchedCount === 0) {
      console.log('\n✅ No products with the issue were found. Your data is already clean!');
    } else {
      console.log(`\n✅ Success! Found ${result.matchedCount} products and updated ${result.modifiedCount} of them.`);
    }
    console.log('-----------------------\n');

  } catch (error) {
    console.error('\n❌ An error occurred during the script execution:');
    console.error(error);
    process.exit(1); // Exit with an error code
  } finally {
    // 4. Disconnect from the database
    console.log('Closing the database connection.');
    await mongoose.disconnect();
    console.log('Disconnected.');
  }
}

// Run the main function
runFix();