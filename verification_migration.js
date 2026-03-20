const pool = require('./src/db');

async function runMigration() {
    console.log("🚀 Starting Email Verification Migration...");

    try {
        // Step 1: Add isTrackerVerified column (default to true for existing users so we don't accidentally block old accounts)
        console.log("⏳ Adding isTrackerVerified column to users table...");
        await pool.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS isTrackerVerified BOOLEAN DEFAULT TRUE;
        `);
        console.log("✅ isTrackerVerified column added successfully!");

        // Step 2: Add email_verification_token column
        console.log("⏳ Adding email_verification_token column...");
        await pool.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS email_verification_token VARCHAR(255) NULL;
        `);
        console.log("✅ email_verification_token column added successfully!");

        console.log("🎉 Migration completed successfully!");
    } catch (err) {
        console.error("❌ Migration failed:", err.message);
    } finally {
        pool.end();
    }
}

runMigration();
