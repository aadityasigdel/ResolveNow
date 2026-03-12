const pool = require('./src/db');

async function migrate() {
    const client = await pool.connect();
    try {
        console.log("Starting migration...");

        // 1. Make password nullable
        await client.query('ALTER TABLE users ALTER COLUMN password DROP NOT NULL');
        console.log("- Password column is now nullable");

        // 2. Add google_id column
        // We use a check to see if it exists first
        const checkGoogleId = await client.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name='users' AND column_name='google_id'
        `);
        
        if (checkGoogleId.rowCount === 0) {
            await client.query('ALTER TABLE users ADD COLUMN google_id VARCHAR(255) UNIQUE');
            console.log("- Added google_id column");
        } else {
            console.log("- google_id column already exists");
        }

        // 3. Add auth_provider column
        const checkAuthProvider = await client.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name='users' AND column_name='auth_provider'
        `);

        if (checkAuthProvider.rowCount === 0) {
            await client.query("ALTER TABLE users ADD COLUMN auth_provider VARCHAR(50) DEFAULT 'local'");
            console.log("- Added auth_provider column");
        } else {
            console.log("- auth_provider column already exists");
        }

        console.log("Migration completed successfully!");
    } catch (err) {
        console.error("Migration failed:", err);
    } finally {
        client.release();
        process.exit();
    }
}

migrate();
