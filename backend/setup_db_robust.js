const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const dbConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
    multipleStatements: true
};

function normalizeSqlForDriver(sql) {
    return sql
        .replace(/^\s*DELIMITER\s+.*$/gim, '')
        .replace(/^\s*\/\/\s*$/gm, ';');
}

async function setupDatabase() {
    console.log("--- Starting Database Setup ---");
    console.log(`Target Host: ${dbConfig.host}`);
    console.log(`Target User: ${dbConfig.user}`);

    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('[OK] Connected to MySQL server.');

        const dbName = process.env.DB_NAME || 'library_db';
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
        console.log(`[OK] Database '${dbName}' checked/created.`);

        await connection.query(`USE ${dbName}`);

        const scripts = ['schema.sql', 'trigger.sql', 'cursor.sql', 'seed.sql'];

        for (const script of scripts) {
            const scriptPath = path.join(__dirname, '../database', script);
            if (fs.existsSync(scriptPath)) {
                console.log(`Executing ${script}...`);
                const sql = normalizeSqlForDriver(fs.readFileSync(scriptPath, 'utf8'));
                try {
                    await connection.query(sql);
                    console.log(`  -> [Success] ${script}`);
                } catch (sqlErr) {
                    console.error(`  -> [Error] Failed to execute ${script}: ${sqlErr.message}`);
                }
            } else {
                console.warn(`  -> [Skip] File not found: ${scriptPath}`);
            }
        }

        console.log("--- Setup Completed Successfully ---");

    } catch (error) {
        console.error('FATAL ERROR:', error.message);
        if (error.code === 'ECONNREFUSED') {
            console.error("Is your MySQL server running? Is it listening on 127.0.0.1:3306?");
        }
    } finally {
        if (connection) await connection.end();
    }
}

setupDatabase();
