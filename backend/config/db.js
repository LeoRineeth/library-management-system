const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

// Debugging logs to verify env variables are loaded
console.log('Connecting to MySQL with:', {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    database: process.env.DB_NAME || 'library_db'
});

const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
    database: process.env.DB_NAME || 'library_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test connection on startup
(async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Successfully connected to the database.');
        connection.release();
    } catch (error) {
        console.error('Database connection failed:', error.message);
        console.error('Is MySQL running? Is the password correct?');
        // Do not crash, let the app run and retry on requests
    }
})();

module.exports = pool;
