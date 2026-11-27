const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET: List all customers
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT 
                c.customer_id,
                c.first_name,
                c.last_name,
                c.email,
                c.phone,
                c.address,
                COUNT(a.account_number) AS total_accounts,
                COALESCE(SUM(a.balance), 0.00) AS total_balance
            FROM Customer c
            LEFT JOIN Account a ON c.customer_id = a.customer_id
            GROUP BY c.customer_id
            ORDER BY c.customer_id DESC
        `;
        const [customers] = await db.query(query);
        res.render('customers/index', { customers, title: 'Customers List' });
    } catch (err) {
        console.error('Error fetching customers:', err);
        res.status(500).render('error', { 
            message: 'Error retrieving customer records', 
            error: err 
        });
    }
});

// GET: Render Add Customer Form
router.get('/add', (req, res) => {
    res.render('customers/add', { title: 'Register Customer', error: null });
});

// POST: Add new customer
router.post('/add', async (req, res) => {
    const { first_name, last_name, email, phone, address } = req.body;

    if (!first_name || !last_name || !email || !phone) {
        return res.render('customers/add', { 
            title: 'Register Customer', 
            error: 'First name, last name, email, and phone are required fields.' 
        });
    }

    try {
        await db.query(
            'INSERT INTO Customer (first_name, last_name, email, phone, address) VALUES (?, ?, ?, ?, ?)',
            [first_name.trim(), last_name.trim(), email.trim(), phone.trim(), address ? address.trim() : null]
        );
        res.redirect('/customers');
    } catch (err) {
        console.error('Error creating customer:', err);
        const errorMsg = err.code === 'ER_DUP_ENTRY' 
            ? 'A customer with this email address already exists.' 
            : 'Failed to create customer.';
        res.render('customers/add', { title: 'Register Customer', error: errorMsg });
    }
});

// POST: Delete customer
router.post('/delete/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM Customer WHERE customer_id = ?', [id]);
        res.redirect('/customers');
    } catch (err) {
        console.error('Error deleting customer:', err);
        res.status(500).render('error', { 
            message: 'Error deleting customer record.', 
            error: err 
        });
    }
});

module.exports = router;
