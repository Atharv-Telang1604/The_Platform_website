const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 2500,
    idleTimeoutMillis: 10000,
    max: 10,
});

pool.on('connect', () => {
    console.log('⚡ Connected to Supabase PostgreSQL database via Direct Connection');
});

pool.on('error', (err) => {
    console.warn('⚠️ Direct PostgreSQL Pool connection note:', err.message);
});

// Wrapped query helper with strict 3-second timeout safety
const safeQuery = async (text, params) => {
    return Promise.race([
        pool.query(text, params),
        new Promise((_, reject) =>
            setTimeout(() => reject(new Error('PostgreSQL Query Timeout (3000ms)')), 3000)
        ),
    ]);
};

module.exports = {
    query: safeQuery,
    pool,
};
