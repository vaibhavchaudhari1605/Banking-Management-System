const express = require('express');
const path = require('path');
require('dotenv').config();

const customerRoutes = require('./routes/customers');
const accountRoutes = require('./routes/accounts');
const transactionRoutes = require('./routes/transactions');

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Mount Routes
app.get('/', (req, res) => res.redirect('/accounts'));
app.use('/customers', customerRoutes);
app.use('/accounts', accountRoutes);
app.use('/transactions', transactionRoutes);

// 404 Handler
app.use((req, res) => {
    res.status(404).render('error', {
        title: 'Page Not Found',
        message: `The requested page "${req.originalUrl}" was not found on this server.`,
        error: null
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Unhandled Application Error:', err);
    res.status(500).render('error', {
        title: 'Server Error',
        message: 'An unexpected internal server error occurred.',
        error: process.env.NODE_ENV === 'production' ? null : err
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(` Bank Management System server running!`);
    console.log(` Web Portal: http://localhost:${PORT}`);
    console.log(`====================================================`);
});

module.exports = app;
