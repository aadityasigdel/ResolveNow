const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    ssl: { rejectUnauthorized: false }
});

async function verifyFeedQuery() {
    const userLat = 0;
    const userLng = 0;
    const limit = 10;
    const offset = 0;

    const query = `
    WITH complaint_stats AS (
      SELECT
        c.complaint_id,
        c.latitude,
        c.longitude,
        6371 * acos(
          LEAST(1, GREATEST(-1,
            cos(radians($1)) * cos(radians(c.latitude)) *
            cos(radians(c.longitude) - radians($2)) +
            sin(radians($1)) * sin(radians(c.latitude))
          ))
        ) AS distance_km
      FROM complaint c
      WHERE c.status = 'Posted'
    )
    SELECT * FROM complaint_stats LIMIT $3 OFFSET $4;
    `;

    try {
        console.log("Testing feed query with user location (0,0)...");
        const { rows } = await pool.query(query, [userLat, userLng, limit, offset]);
        console.log(`Success! Query returned ${rows.length} rows.`);
        if (rows.length > 0) {
            console.log("Sample distance_km:", rows[0].distance_km);
        }
    } catch (err) {
        console.error("Query failed:", err.message);
    } finally {
        await pool.end();
    }
}

verifyFeedQuery();
