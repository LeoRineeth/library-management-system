const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const dbConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true // Important for running SQL scripts
};

function normalizeSqlForDriver(sql) {
    return sql
        .replace(/^\s*DELIMITER\s+.*$/gim, '')
        .replace(/^\s*\/\/\s*$/gm, ';');
}

async function setupDatabase() {
    let connection;
    try {
        // Connect without database selected to create it
        connection = await mysql.createConnection(dbConfig);

        console.log('Connected to MySQL server.');

        // Create database if not exists
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'library_db'}`);
        console.log(`Database ${process.env.DB_NAME || 'library_db'} created or exists.`);

        // Use the database
        await connection.query(`USE ${process.env.DB_NAME || 'library_db'}`);

        // Read and Execute Scripts
        const scripts = ['schema.sql', 'trigger.sql', 'cursor.sql', 'seed.sql'];

        for (const script of scripts) {
            const scriptPath = path.join(__dirname, '../database', script);
            if (fs.existsSync(scriptPath)) {
                const sql = fs.readFileSync(scriptPath, 'utf8');
                console.log(`Executing ${script}...`);
                await connection.query(normalizeSqlForDriver(sql));
                console.log(`${script} executed successfully.`);
            } else {
                console.error(`File ${scriptPath} not found.`);
            }
        }

        console.log('Database setup completed successfully.');

    } catch (error) {
        console.error('Error setting up database:', error);
    } finally {
        if (connection) await connection.end();
    }
}

setupDatabase();
