require('dotenv').config();

const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');

if (process.env.VITEST === 'true') {
    module.exports = {
        query:   function() { return Promise.resolve({ rows: [], rowCount: 0 }); },
        connect: function() { return Promise.resolve({ query: function() { return Promise.resolve({ rows: [], rowCount: 0 }); }, release: function() {} }); },
        on:  function() {},
        end: function() { return Promise.resolve(); },
    };
} else {
    const { Pool } = require('pg');

    // DATABASE_URL (set on Render/production) connects over TLS, as managed
    // Postgres requires. Without it, fall back to the discrete DB_* vars for
    // local development, where SSL is typically unsupported.
    const connectionString = process.env.DATABASE_URL;

    const connectionConfig = connectionString
        ? {
            connectionString,
            ssl: { rejectUnauthorized: false },
        }
        : {
            user: process.env.DB_USER,
            host: process.env.DB_HOST,
            database: process.env.DB_NAME,
            password: process.env.DB_PASSWORD,
            port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
        };

    const pool = new Pool({
        ...connectionConfig,
        max: 10,
        idleTimeoutMillis: 30000,
    });

    pool.connect()
        .then(client => {
            console.log('Connected to PostgreSQL successfully');
            client.release();
        })
        .catch(err => console.error('PostgreSQL connection error', err.stack));

    module.exports = pool;
}

