const db = require('./backend/config/db');
const bcrypt = require('bcryptjs');

async function testRegistration() {
    console.log("=== Testing Registration Logic ===");
    try {
        const name = "Test User";
        const email = "test@example.com";
        const password = "password123";
        const role = "User";

        console.log("1. Hashing password...");
        const hashedPassword = await bcrypt.hash(password, 8);
        console.log("   [OK] Hashed:", hashedPassword);

        console.log("2. Inserting into Database...");
        const [result] = await db.query(
            'INSERT INTO Users (Name, Email, Password, Role) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, role]
        );
        console.log("   [OK] Insert Result:", result);
        console.log("REGISTRATION LOGIC IS WORKING CORRECTLY.");

        // Cleanup
        console.log("3. Cleaning up test user...");
        await db.query('DELETE FROM Users WHERE Email = ?', [email]);
        console.log("   [OK] Cleanup complete.");

    } catch (error) {
        console.error("\n[FAIL] Registration Logic Failed!");
        console.error("Error Message:", error.message);
        console.error("Error Code:", error.code);
        if (error.code === 'ER_NO_SUCH_TABLE') {
            console.error("SUGGESTION: The 'Users' table does not exist. Run 'node backend/setup_database.js'");
        } else if (error.code === 'ECONNREFUSED') {
            console.error("SUGGESTION: Database is not running.");
        }
    } finally {
        process.exit();
    }
}

testRegistration();
