const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET: List all accounts
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT 
                a.account_number, 
                a.account_type, 
                a.balance, 
                a.created_at,
                CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
                c.customer_id,
                b.branch_name,
                b.branch_city
            FROM Account a
            JOIN Customer c ON a.customer_id = c.customer_id
            JOIN Branch b ON a.branch_id = b.branch_id
            ORDER BY a.account_number DESC
        `;
        const [accounts] = await db.query(query);
        res.render('accounts/index', { accounts, title: 'Bank Accounts' });
    } catch (err) {
        console.error('Error retrieving accounts:', err);
        res.status(500).render('error', { 
            message: 'Error retrieving bank accounts.', 
            error: err 
        });
    }
});

// GET: Render account creation form
router.get('/add', async (req, res) => {
    try {
        const [customers] = await db.query('SELECT customer_id, first_name, last_name, email FROM Customer ORDER BY first_name ASC');
        const [branches] = await db.query('SELECT branch_id, branch_name, branch_city FROM Branch ORDER BY branch_name ASC');
        res.render('accounts/add', { 
            customers, 
            branches, 
            selectedCustomerId: req.query.customer_id || null,
            title: 'Open New Account', 
            error: null 
        });
    } catch (err) {
        console.error('Error loading account form data:', err);
        res.status(500).render('error', { 
            message: 'Error loading account form options.', 
            error: err 
        });
    }
});

// POST: Create a new account
router.post('/add', async (req, res) => {
    const { customer_id, branch_id, account_type, initial_deposit } = req.body;
    const balance = parseFloat(initial_deposit) || 0.00;

    if (!customer_id || !branch_id || !account_type) {
        return res.status(400).render('error', { 
            message: 'Customer, Branch, and Account Type are required.', 
            error: null 
        });
    }

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const [result] = await connection.query(
            'INSERT INTO Account (customer_id, branch_id, account_type, balance) VALUES (?, ?, ?, ?)',
            [customer_id, branch_id, account_type, balance]
        );

        const newAccountNumber = result.insertId;

        // If initial deposit > 0, record the transaction log
        if (balance > 0) {
            await connection.query(
                'INSERT INTO Transaction (account_number, transaction_type, amount, description) VALUES (?, ?, ?, ?)',
                [newAccountNumber, 'Deposit', balance, 'Initial opening deposit']
            );
        }

        await connection.commit();
        res.redirect('/accounts');
    } catch (err) {
        await connection.rollback();
        console.error('Error creating account:', err);
        res.status(500).render('error', { 
            message: 'Failed to create new account.', 
            error: err 
        });
    } finally {
        connection.release();
    }
});

// POST: Delete an account
router.post('/delete/:accountNumber', async (req, res) => {
    const { accountNumber } = req.params;
    try {
        await db.query('DELETE FROM Account WHERE account_number = ?', [accountNumber]);
        res.redirect('/accounts');
    } catch (err) {
        console.error('Error deleting account:', err);
        res.status(500).render('error', { 
            message: 'Failed to delete account.', 
            error: err 
        });
    }
});

module.exports = router;
