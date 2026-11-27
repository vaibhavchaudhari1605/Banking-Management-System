# Bank Management System

Full-stack Bank Management System web application built with **Node.js (Express)**, **MySQL**, **EJS**, and **Bootstrap 5**.

---

## 🛠️ Technology Stack

- **Backend:** Node.js, Express.js (`mysql2/promise`, `dotenv`)
- **Database:** MySQL (relational schema with foreign keys and ACID transactions)
- **Frontend:** EJS templating engine, Bootstrap 5, Bootstrap Icons

---

## 📁 Project Structure

```
bank-system/
|-- config/
|   `-- db.js            # MySQL connection pool
|-- routes/
|   |-- customers.js     # Customer routes (List, Add, Delete)
|   |-- accounts.js      # Account routes (List, Add, Delete)
|   `-- transactions.js  # Transaction routes (Ledger & Atomic Transfer)
|-- views/
|   |-- partials/
|   |   |-- header.ejs   # Bootstrap Navbar & styling
|   |   `-- footer.ejs   # Footer partial
|   |-- accounts/
|   |   |-- index.ejs    # View all accounts & balance metrics
|   |   `-- add.ejs      # Open new account form
|   |-- customers/
|   |   |-- index.ejs    # View customer directory
|   |   `-- add.ejs      # Register new customer form
|   |-- transactions/
|   |   |-- index.ejs    # Transaction audit history
|   |   `-- transfer.ejs # Atomic fund transfer interface
|   `-- error.ejs        # Error view
|-- public/
|   `-- css/
|       `-- style.css    # Custom styles
|-- scripts/
|   `-- setup-db.js      # Automated database & seed data migration
|-- app.js               # Application entry point
|-- schema.sql           # MySQL tables and seed records
|-- package.json
`-- .env                 # Database credentials
```

---

## 🚀 Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Database
Update the `.env` file with your MySQL server credentials:
```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=bank_management_db
```

### 3. Initialize Database & Seed Data
Run the automated schema migration:
```bash
npm run setup-db
```
*(Alternatively, import `schema.sql` into **MySQL Workbench** directly).*

### 4. Start the Application
```bash
npm start
```
Or with auto-reload:
```bash
npm run dev
```

Visit the web portal in your browser at:
**[http://localhost:3000](http://localhost:3000)**

---

## 💡 Key Architectural Features

- **ACID Transactions with Row Locking:** Fund transfers use MySQL `connection.beginTransaction()` and pessimistic row-level locking (`FOR UPDATE`) with deterministic ordering (`acc1 < acc2`) to prevent race conditions and concurrent transfer deadlocks.
- **Relational Integrity:** Foreign keys enforce data constraints across `Branch`, `Customer`, `Account`, and `Transaction` entities.
- **Precision Accounting:** Currency balances and transaction amounts use MySQL `DECIMAL(15, 2)` to eliminate floating-point precision loss.
