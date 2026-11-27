-- =============================================================================
-- Bank Management System Database Schema & Indian Demographic Seed Data (INR)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS bank_management_db;
USE bank_management_db;

-- Drop child tables first to respect foreign key constraints
DROP TABLE IF EXISTS Transaction;
DROP TABLE IF EXISTS Loan;
DROP TABLE IF EXISTS Employee;
DROP TABLE IF EXISTS Account;
DROP TABLE IF EXISTS Customer;
DROP TABLE IF EXISTS Branch;

-- 1. Branch Table
CREATE TABLE Branch (
    branch_id INT AUTO_INCREMENT PRIMARY KEY,
    branch_name VARCHAR(100) NOT NULL,
    branch_city VARCHAR(50) NOT NULL,
    assets DECIMAL(15, 2) DEFAULT 0.00
);

-- 2. Customer Table
CREATE TABLE Customer (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address VARCHAR(255)
);

-- 3. Account Table
CREATE TABLE Account (
    account_number BIGINT AUTO_INCREMENT PRIMARY KEY,
    account_type ENUM('Savings', 'Checking', 'Fixed Deposit') NOT NULL,
    balance DECIMAL(15, 2) DEFAULT 0.00,
    customer_id INT NOT NULL,
    branch_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES Customer(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (branch_id) REFERENCES Branch(branch_id) ON DELETE RESTRICT
);

-- 4. Transaction Table
CREATE TABLE Transaction (
    transaction_id INT AUTO_INCREMENT PRIMARY KEY,
    account_number BIGINT NOT NULL,
    transaction_type ENUM('Deposit', 'Withdrawal', 'Transfer') NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    description VARCHAR(255),
    FOREIGN KEY (account_number) REFERENCES Account(account_number) ON DELETE CASCADE
);

-- 5. Loan Table
CREATE TABLE Loan (
    loan_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    branch_id INT NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    interest_rate DECIMAL(5, 2) NOT NULL,
    status ENUM('Pending', 'Approved', 'Rejected', 'Paid') DEFAULT 'Pending',
    FOREIGN KEY (customer_id) REFERENCES Customer(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (branch_id) REFERENCES Branch(branch_id) ON DELETE RESTRICT
);

-- 6. Employee Table
CREATE TABLE Employee (
    employee_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    branch_id INT NOT NULL,
    role VARCHAR(50) NOT NULL,
    salary DECIMAL(10, 2) NOT NULL,
    hire_date DATE NOT NULL,
    FOREIGN KEY (branch_id) REFERENCES Branch(branch_id) ON DELETE RESTRICT
);

-- =============================================================================
-- SEED DATA (10 RECORDS IN EACH TABLE - INDIA / INR)
-- =============================================================================

-- 1. Branch Table (10 records across major Indian commercial hubs)
INSERT INTO Branch (branch_id, branch_name, branch_city, assets) VALUES
(1, 'Nariman Point Flagship Branch', 'Mumbai', 1250000000.00),
(2, 'Connaught Place Main Branch', 'New Delhi', 980000000.00),
(3, 'Indiranagar Tech Hub Branch', 'Bengaluru', 850000000.00),
(4, 'HITEC City Metro Branch', 'Hyderabad', 720000000.00),
(5, 'T. Nagar Commercial Branch', 'Chennai', 640000000.00),
(6, 'Park Street Heritage Branch', 'Kolkata', 590000000.00),
(7, 'Shivaji Nagar Prime Branch', 'Pune', 510000000.00),
(8, 'SG Highway Corporate Branch', 'Ahmedabad', 480000000.00),
(9, 'MI Road Central Branch', 'Jaipur', 370000000.00),
(10, 'Marine Drive Harbour Branch', 'Kochi', 420000000.00);

-- 2. Customer Table (10 records of Indian customers)
INSERT INTO Customer (customer_id, first_name, last_name, email, phone, address) VALUES
(1, 'Aarav', 'Sharma', 'aarav.sharma@example.in', '+91 98201 12345', '42 Linking Road, Bandra West, Mumbai, Maharashtra'),
(2, 'Priya', 'Patel', 'priya.patel@example.in', '+91 98791 23456', '15 CG Road, Navrangpura, Ahmedabad, Gujarat'),
(3, 'Rohan', 'Verma', 'rohan.verma@example.in', '+91 98110 34567', '88 Barakhamba Road, Connaught Place, New Delhi, Delhi'),
(4, 'Ananya', 'Iyer', 'ananya.iyer@example.in', '+91 98401 45678', '27 Khader Nawaz Khan Road, Nungambakkam, Chennai, Tamil Nadu'),
(5, 'Vikram', 'Reddy', 'vikram.reddy@example.in', '+91 98490 56789', '102 Jubilee Hills, Road No. 36, Hyderabad, Telangana'),
(6, 'Sneha', 'Mukherjee', 'sneha.mukherjee@example.in', '+91 98300 67890', '54 Southern Avenue, Ballygunge, Kolkata, West Bengal'),
(7, 'Aditya', 'Kulkarni', 'aditya.kulkarni@example.in', '+91 98220 78901', '19 Fergusson College Road, Deccan, Pune, Maharashtra'),
(8, 'Neha', 'Nair', 'neha.nair@example.in', '+91 98470 89012', '73 Panampilly Nagar, Ernakulam, Kochi, Kerala'),
(9, 'Kabir', 'Mehta', 'kabir.mehta@example.in', '+91 98290 90123', '31 Tonk Road, Bapu Nagar, Jaipur, Rajasthan'),
(10, 'Divya', 'Rao', 'divya.rao@example.in', '+91 98450 01234', '65 100 Feet Road, Indiranagar, Bengaluru, Karnataka');

-- 3. Account Table (10 accounts with balances in INR)
INSERT INTO Account (account_number, account_type, balance, customer_id, branch_id, created_at) VALUES
(1001, 'Savings', 125000.50, 1, 1, '2024-01-15 10:30:00'),
(1002, 'Checking', 485000.00, 2, 8, '2024-02-10 11:15:00'),
(1003, 'Fixed Deposit', 1500000.00, 3, 2, '2024-03-05 09:45:00'),
(1004, 'Savings', 78400.00, 4, 5, '2024-03-22 14:20:00'),
(1005, 'Checking', 920000.00, 5, 4, '2024-04-12 16:10:00'),
(1006, 'Savings', 215600.75, 6, 6, '2024-05-18 10:05:00'),
(1007, 'Savings', 340000.00, 7, 7, '2024-06-01 12:30:00'),
(1008, 'Fixed Deposit', 2500000.00, 8, 10, '2024-06-25 15:50:00'),
(1009, 'Savings', 62300.25, 9, 9, '2024-07-14 11:40:00'),
(1010, 'Checking', 750000.00, 10, 3, '2024-08-02 13:15:00');

-- 4. Transaction Table (10 realistic banking transactions in INR)
INSERT INTO Transaction (transaction_id, account_number, transaction_type, amount, transaction_date, description) VALUES
(1, 1001, 'Deposit', 50000.00, '2024-08-10 10:30:00', 'Salary credit via NEFT from TCS Ltd'),
(2, 1001, 'Withdrawal', 15000.00, '2024-08-12 18:45:00', 'ATM Cash Withdrawal Nariman Point Branch'),
(3, 1002, 'Deposit', 200000.00, '2024-08-14 12:15:00', 'Client payment RTGS credit from Adani Ent'),
(4, 1003, 'Deposit', 1500000.00, '2024-03-05 09:45:00', 'Term Deposit Creation 3-Year Tenure @ 7.5% p.a.'),
(5, 1004, 'Withdrawal', 12000.00, '2024-08-20 16:30:00', 'Debit card POS transaction at T. Nagar Chennai'),
(6, 1005, 'Transfer', 50000.00, '2024-08-22 11:20:00', 'IMPS fund transfer to vendor for hardware supply'),
(7, 1006, 'Deposit', 45000.00, '2024-08-25 14:10:00', 'Dividend payout credit from ITC Ltd'),
(8, 1007, 'Transfer', 25000.00, '2024-08-28 09:50:00', 'Inter-branch fund transfer to Account #1001'),
(9, 1009, 'Deposit', 20000.00, '2024-09-02 15:25:00', 'Cash deposit at Jaipur MI Road branch CDM'),
(10, 1010, 'Withdrawal', 35000.00, '2024-09-05 17:00:00', 'Cheque clearing via CTS clearing house #8839');

-- 5. Loan Table (10 loans categorized across Indian banking portfolio)
INSERT INTO Loan (loan_id, customer_id, branch_id, amount, interest_rate, status) VALUES
(1, 1, 1, 6500000.00, 8.50, 'Approved'),
(2, 2, 8, 1200000.00, 9.25, 'Approved'),
(3, 3, 2, 450000.00, 11.75, 'Paid'),
(4, 4, 5, 2800000.00, 9.00, 'Pending'),
(5, 5, 4, 15000000.00, 10.50, 'Approved'),
(6, 6, 6, 350000.00, 12.00, 'Rejected'),
(7, 7, 7, 5200000.00, 8.65, 'Approved'),
(8, 8, 10, 850000.00, 9.10, 'Paid'),
(9, 9, 9, 600000.00, 11.50, 'Pending'),
(10, 10, 3, 8500000.00, 8.40, 'Approved');

-- 6. Employee Table (10 bank personnel with Indian salaries in INR)
INSERT INTO Employee (employee_id, first_name, last_name, branch_id, role, salary, hire_date) VALUES
(1, 'Rajesh', 'Khanna', 1, 'Chief Branch Manager', 145000.00, '2016-04-01'),
(2, 'Meenakshi', 'Sundaram', 5, 'Assistant General Manager', 135000.00, '2017-07-15'),
(3, 'Amitabh', 'Sengupta', 6, 'Senior Branch Manager', 125000.00, '2018-02-10'),
(4, 'Suresh', 'Babu', 4, 'Senior Credit Officer', 98000.00, '2019-06-01'),
(5, 'Pooja', 'Sharma', 2, 'Senior Relationship Manager', 88000.00, '2020-01-20'),
(6, 'Karthik', 'Narayanan', 3, 'IT & Systems Lead', 95000.00, '2020-09-15'),
(7, 'Sunita', 'Joshi', 7, 'Loan Processing Officer', 72000.00, '2021-03-10'),
(8, 'Hardik', 'Pandya', 8, 'Forex & Treasury Associate', 68000.00, '2021-11-01'),
(9, 'Geeta', 'Choudhary', 9, 'Head Cashier', 58000.00, '2022-05-18'),
(10, 'Mathew', 'Thomas', 10, 'Customer Service Desk Officer', 52000.00, '2023-08-01');
