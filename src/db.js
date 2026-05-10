require('dotenv').config();

const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');

if (process.env.VITEST === 'true') {
    module.exports = {
        query: function () {
            return Promise.resolve({ rows: [], rowCount: 0 });
        },

        connect: function () {
            return Promise.resolve({
                query: function () {
                    return Promise.resolve({ rows: [], rowCount: 0 });
                },
                release: function () { }
            });
        },

        on: function () { },

        end: function () {
            return Promise.resolve();
        },
    };

} else {
    const { Pool } = require('pg');

    const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: {
            rejectUnauthorized: false,
        },
        max: 10,
        idleTimeoutMillis: 30000,
    });


    pool.connect()
        .then(client => {
            console.log('Connected to PostgreSQL successfully');
            client.release();
        })
        .catch(err => {
            console.error('PostgreSQL connection error:', err);
        });

    module.exports = pool;
}