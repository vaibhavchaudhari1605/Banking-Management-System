const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function setupDatabase() {
    console.log('[Setup] Starting MySQL database initialization...');
    console.log(`[Setup] Target Host: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 3306}`);
    console.log(`[Setup] User: ${process.env.DB_USER || 'root'}`);

    let connection;
    try {
        // Connect initially without specifying a database so we can create it
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT) || 3306,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            multipleStatements: true
        });

        console.log('[Setup] Connected to MySQL server.');

        const schemaPath = path.join(__dirname, '..', 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log('[Setup] Executing schema.sql statements...');
        await connection.query(schemaSql);

        console.log('---------------------------------------------------------');
        console.log(' Success: Database `bank_management_db` and tables created!');
        console.log(' Initial seed data inserted (Branches, Customers, Accounts).');
        console.log(' You can now run `npm start` to launch the application.');
        console.log('---------------------------------------------------------');
    } catch (err) {
        console.error('\n[Setup Error] Failed to initialize database:');
        console.error(err);
        console.log('\nTroubleshooting checklist:');
        console.log('1. Ensure MySQL server / MySQL Workbench service is running.');
        console.log('2. Check your `.env` file credentials (DB_HOST, DB_USER, DB_PASSWORD, DB_PORT).');
        console.log('3. If you have a root password, set `DB_PASSWORD=your_password` in `.env`.');
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

setupDatabase();
