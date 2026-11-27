const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET: View transaction history
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT 
                t.transaction_id,
                t.account_number,
                t.transaction_type,
                t.amount,
                t.transaction_date,
                t.description,
                CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
                a.account_type
            FROM Transaction t
            JOIN Account a ON t.account_number = a.account_number
            JOIN Customer c ON a.customer_id = c.customer_id
            ORDER BY t.transaction_date DESC
            LIMIT 100
        `;
        const [transactions] = await db.query(query);
        res.render('transactions/index', { transactions, title: 'Transaction History' });
    } catch (err) {
        console.error('Error loading transactions:', err);
        res.status(500).render('error', { 
            message: 'Error loading transactions.', 
            error: err 
        });
    }
});

// GET: Render transfer form
router.get('/transfer', async (req, res) => {
    try {
        const [accounts] = await db.query(`
            SELECT 
                a.account_number, 
                a.balance, 
                a.account_type,
                CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
                b.branch_name
            FROM Account a
            JOIN Customer c ON a.customer_id = c.customer_id
            JOIN Branch b ON a.branch_id = b.branch_id
            ORDER BY a.account_number ASC
        `);
        res.render('transactions/transfer', { accounts, error: null, success: null, title: 'Transfer Funds' });
    } catch (err) {
        console.error('Error loading transfer form:', err);
        res.status(500).render('error', { 
            message: 'Error loading transfer form.', 
            error: err 
        });
    }
});

// POST: Atomic Fund Transfer with Deadlock-Free Locking
router.post('/transfer', async (req, res) => {
    const { from_account, to_account, amount } = req.body;
    const transferAmount = parseFloat(amount);

    // Fetch accounts to re-render in case of validation error
    const getAccountsList = async () => {
        const [accs] = await db.query(`
            SELECT a.account_number, a.balance, a.account_type, CONCAT(c.first_name, ' ', c.last_name) AS customer_name
            FROM Account a
            JOIN Customer c ON a.customer_id = c.customer_id
            ORDER BY a.account_number ASC
        `);
        return accs;
    };

    if (from_account === to_account) {
        const accounts = await getAccountsList();
        return res.status(400).render('transactions/transfer', { 
            accounts, 
            error: 'Source and destination accounts must be different.', 
            success: null,
            title: 'Transfer Funds' 
        });
    }

    if (isNaN(transferAmount) || transferAmount <= 0) {
        const accounts = await getAccountsList();
        return res.status(400).render('transactions/transfer', { 
            accounts, 
            error: 'Please enter a valid positive transfer amount.', 
            success: null,
            title: 'Transfer Funds' 
        });
    }

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Sort account numbers numerically to avoid deadlocks across concurrent transactions
        const fromAccNum = Number(from_account);
        const toAccNum = Number(to_account);
        const [accFirst, accSecond] = [fromAccNum, toAccNum].sort((a, b) => a - b);

        // Lock both account rows atomically
        const [lockedRows] = await connection.query(
            'SELECT account_number, balance FROM Account WHERE account_number IN (?, ?) FOR UPDATE',
            [accFirst, accSecond]
        );

        const sender = lockedRows.find(r => r.account_number === fromAccNum);
        const receiver = lockedRows.find(r => r.account_number === toAccNum);

        if (!sender) {
            await connection.rollback();
            const accounts = await getAccountsList();
            return res.status(404).render('transactions/transfer', { 
                accounts, 
                error: 'Sender account not found.', 
                success: null,
                title: 'Transfer Funds' 
            });
        }

        if (!receiver) {
            await connection.rollback();
            const accounts = await getAccountsList();
            return res.status(404).render('transactions/transfer', { 
                accounts, 
                error: 'Receiver account not found.', 
                success: null,
                title: 'Transfer Funds' 
            });
        }

        const senderBalance = parseFloat(sender.balance);
        if (senderBalance < transferAmount) {
            await connection.rollback();
            const accounts = await getAccountsList();
            return res.status(400).render('transactions/transfer', { 
                accounts, 
                error: `Insufficient balance in account #${fromAccNum}. Current balance is ₹${senderBalance.toFixed(2)}.`, 
                success: null,
                title: 'Transfer Funds' 
            });
        }

        // Deduct from sender and credit to receiver
        await connection.query(
            'UPDATE Account SET balance = balance - ? WHERE account_number = ?',
            [transferAmount, fromAccNum]
        );

        await connection.query(
            'UPDATE Account SET balance = balance + ? WHERE account_number = ?',
            [transferAmount, toAccNum]
        );

        // Record dual audit logs
        await connection.query(
            'INSERT INTO Transaction (account_number, transaction_type, amount, description) VALUES (?, ?, ?, ?)',
            [fromAccNum, 'Transfer', transferAmount, `Transfer to Account #${toAccNum}`]
        );

        await connection.query(
            'INSERT INTO Transaction (account_number, transaction_type, amount, description) VALUES (?, ?, ?, ?)',
            [toAccNum, 'Transfer', transferAmount, `Received from Account #${fromAccNum}`]
        );

        await connection.commit();
        res.redirect('/transactions');
    } catch (err) {
        await connection.rollback();
        console.error('Transfer transaction failed:', err);
        const accounts = await getAccountsList();
        res.status(500).render('transactions/transfer', { 
            accounts, 
            error: 'Transaction failed due to an internal server error: ' + err.message, 
            success: null,
            title: 'Transfer Funds' 
        });
    } finally {
        connection.release();
    }
});

module.exports = router;
