# Good Bank Management System

A web-based banking application prototype implementing the core Good Bank user stories: secure authentication, balance dashboard, credit/debit transactions, transaction history, and deposit creation.

## Tech Stack
- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Database**: SQLite
- **Security**: JWT authentication, password hashing with bcrypt, account lockout after failed login attempts

## Folder Structure
- `backend/` - Express API, authentication, transaction and deposit endpoints
- `frontend/` - React UI with Dashboard, Credit, Debit, History, Deposit, and Reset Password screens

## Key Features
- Secure login with masked password and visibility toggle
- Account lockout for 10 minutes after 3 failed attempts
- Forgot Password / Reset Password flow with token issuance
- Sticky balance display with green/red visual feedback
- Keyboard shortcuts: `C` = Credit, `D` = Debit, `Y` = Transaction History
- Real-time balance updates via server summary endpoint
- Debit validation preventing zero-balance or overdrawn actions
- Deposit creation auto-debits the main balance
- Transaction history with credit/debit color formatting and running balance

## Database Schema
- `users(id, username, email, password_hash, current_balance, failed_attempts, locked_until, reset_token, reset_token_expiry, created_at)`
- `transactions(id, user_id, type, amount, description, category, date, created_at)`
- `deposits(id, user_id, amount, tenure_months, interest_rate, start_date, maturity_date, status, created_at)`

## Core Logic Highlights
- `backend/db.js`: SQLite trigger `update_balance_after_transaction` updates `users.current_balance` after every credit or debit transaction.
- `backend/routes/transactions.js`: Debit route validates current balance and blocks transactions when balance is zero or insufficient.
- `backend/routes/deposits.js`: Deposit creation validates amount against current balance, inserts a deposit record and creates a debit transaction in one transaction.

## Run Locally
1. Open a terminal in the workspace root.
2. Install backend dependencies:
   ```powershell
   cd backend
   npm install
   ```
3. Start backend server:
   ```powershell
   npm start
   ```
4. In a second terminal, install frontend dependencies:
   ```powershell
   cd frontend
   npm install
   ```
5. Start frontend:
   ```powershell
   npm run dev
   ```
6. Open `http://localhost:5173`

## Demo Credentials
- Username: `goodbank`
- Password: `Passw0rd!`

## Notes
- The application uses a demo reset token returned in the response for development and validation.
- Every sub-page includes a **Back** button to return to the Dashboard and an **Exit** button to log out.
