const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database(path.join(__dirname, 'goodbank.db'));

const init = () => {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE,
        password_hash TEXT NOT NULL,
        current_balance REAL NOT NULL DEFAULT 0,
        failed_attempts INTEGER NOT NULL DEFAULT 0,
        locked_until INTEGER,
        reset_token TEXT,
        reset_token_expiry INTEGER,
        created_at INTEGER NOT NULL
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('credit','debit')),
        amount REAL NOT NULL CHECK(amount > 0),
        description TEXT,
        category TEXT,
        date TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id)
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS deposits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        amount REAL NOT NULL CHECK(amount > 0),
        tenure_months INTEGER NOT NULL CHECK(tenure_months > 0),
        interest_rate REAL NOT NULL CHECK(interest_rate >= 0),
        start_date TEXT NOT NULL,
        maturity_date TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        created_at INTEGER NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id)
      )
    `);

    db.run(`
      CREATE TRIGGER IF NOT EXISTS update_balance_after_transaction
      AFTER INSERT ON transactions
      BEGIN
        UPDATE users
        SET current_balance = current_balance +
          CASE NEW.type WHEN 'credit' THEN NEW.amount ELSE -NEW.amount END
        WHERE id = NEW.user_id;
      END;
    `);

    db.get('SELECT id FROM users LIMIT 1', (err, row) => {
      if (err) {
        console.error('Failed to query users table', err);
        return;
      }
      if (!row) {
        const passwordHash = bcrypt.hashSync('Passw0rd!', 10);
        db.run(
          'INSERT INTO users (username, email, password_hash, current_balance, created_at) VALUES (?, ?, ?, ?, ?)',
          ['goodbank', 'admin@goodbank.local', passwordHash, 2500.0, Date.now()],
          (insertErr) => {
            if (insertErr) console.error('Failed to create default user', insertErr);
            else console.log('Default user created: username=goodbank password=Passw0rd!');
          }
        );
      }
    });
  });
};

init();

module.exports = db;
