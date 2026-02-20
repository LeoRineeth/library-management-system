const path = require('path');
const http = require('http');

let dotenv;
try {
    dotenv = require('dotenv');
} catch (err) {
    dotenv = require(path.join(__dirname, 'backend', 'node_modules', 'dotenv'));
}

dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

let mysql;
try {
    mysql = require('mysql2/promise');
} catch (err) {
    mysql = require(path.join(__dirname, 'backend', 'node_modules', 'mysql2', 'promise'));
}

async function testSystem() {
    console.log("=== DIAGNOSTIC TOOL ===");

    // 1. Check MySQL
    console.log("\n1. Testing MySQL Connection...");
    const dbConfig = {
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
        database: process.env.DB_NAME || 'library_db'
    };

    try {
        const start = Date.now();
        const conn = await mysql.createConnection(dbConfig);
        console.log(`[PASS] Connected to MySQL in ${Date.now() - start}ms`);

        const [rows] = await conn.query("SHOW TABLES");
        const tables = rows.map(r => Object.values(r)[0]);
        console.log("Tables found:", tables.join(", "));

        const required = ['users', 'books', 'borrowrecords'];
        const missing = required.filter(t => !tables.map(tb => tb.toLowerCase()).includes(t));

        if (missing.length > 0) {
            console.error(`[FAIL] Missing tables: ${missing.join(", ")}`);
            console.log("SUGGESTION: Run 'node backend/setup_database.js'");
        } else {
            console.log("[PASS] All required tables exist.");
        }
        await conn.end();
    } catch (e) {
        const detail = e && (e.message || e.code) ? `${e.message || e.code}` : 'Unknown MySQL error';
        console.error(`[FAIL] MySQL Error: ${detail}`);
        console.log("SUGGESTION: Ensure MySQL is running. Check password in backend/.env");
    }

    // 2. Check Backend Port
    console.log("\n2. Testing Backend Port (5000)...");
    const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/',
        method: 'GET',
        timeout: 2000
    };

    let backendDone = false;
    const req = http.request(options, (res) => {
        backendDone = true;
        if (res.statusCode >= 200 && res.statusCode < 400) {
            console.log(`[PASS] Backend responded with status: ${res.statusCode}`);
        } else {
            console.error(`[FAIL] Backend responded with status: ${res.statusCode}`);
            console.log("SUGGESTION: Backend is up but likely has DB/config issues.");
        }
        res.resume();
    });

    req.on('error', (e) => {
        if (backendDone) return;
        console.error(`[FAIL] Backend unreachable: ${e.message}`);
        console.log("SUGGESTION: Frontend cannot talk to Backend if this fails.");
    });

    req.on('timeout', () => {
        if (backendDone) return;
        backendDone = true;
        req.destroy();
        console.error(`[FAIL] Backend timed out.`);
    });

    req.end();
}

testSystem();
