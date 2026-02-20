const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const dbConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
    multipleStatements: true
};

async function forceSetup() {
    console.log("=== FORCING DATABASE SETUP ===");
    let connection;
    try {
        console.log("1. Connecting...");
        connection = await mysql.createConnection(dbConfig);

        console.log("2. Creating Database...");
        const dbName = process.env.DB_NAME || 'library_db';
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
        await connection.query(`USE ${dbName}`);

        console.log("3. Creating Tables...");

        // Users
        await connection.query(`
            CREATE TABLE IF NOT EXISTS Users (
                UserID INT AUTO_INCREMENT PRIMARY KEY,
                Name VARCHAR(255) NOT NULL,
                Email VARCHAR(255) NOT NULL UNIQUE,
                Password VARCHAR(255) NOT NULL,
                Role ENUM('Admin', 'User') DEFAULT 'User',
                CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log("   - Users Table Created/Exists");

        // Books
        await connection.query(`
            CREATE TABLE IF NOT EXISTS Books (
                BookID INT AUTO_INCREMENT PRIMARY KEY,
                Title VARCHAR(255) NOT NULL,
                Author VARCHAR(255) NOT NULL,
                ISBN VARCHAR(13) NOT NULL UNIQUE,
                Category VARCHAR(100),
                Description TEXT,
                Quantity INT DEFAULT 0,
                Type ENUM('Physical', 'EBook') NOT NULL,
                Price DECIMAL(10, 2) NOT NULL
            )
        `);
        console.log("   - Books Table Created/Exists");

        // BorrowRecords
        await connection.query(`
            CREATE TABLE IF NOT EXISTS BorrowRecords (
                RecordID INT AUTO_INCREMENT PRIMARY KEY,
                UserID INT,
                BookID INT,
                IssueDate DATETIME DEFAULT CURRENT_TIMESTAMP,
                DueDate DATETIME NOT NULL,
                ReturnDate DATETIME,
                Status ENUM('Issued', 'Returned', 'Overdue') DEFAULT 'Issued',
                OverdueDays INT DEFAULT 0,
                FineAmount DECIMAL(10, 2) DEFAULT 0.00,
                FOREIGN KEY (UserID) REFERENCES Users(UserID),
                FOREIGN KEY (BookID) REFERENCES Books(BookID)
            )
        `);
        console.log("   - BorrowRecords Table Created/Exists");

        console.log("=== SETUP COMPLETE ===");

    } catch (error) {
        console.error("SETUP FAILED:", error);
    } finally {
        if (connection) await connection.end();
    }
}

forceSetup();
